"""Maneja la interfaz real de Posting sin pantalla y envía los ejemplos al servidor local.

Uso: python posting-smoke.py <carpeta de colección> [captura.svg]
Debe ejecutarse con el Python de Posting (ver README).
"""
import asyncio
import os
import sys
import tempfile
from pathlib import Path

sandbox = tempfile.mkdtemp()
os.environ.update(XDG_DATA_HOME=sandbox, XDG_CONFIG_HOME=sandbox, POSTING_LAYOUT="vertical",
                  POSTING_SPACING="compact", POSTING_HEADING__VISIBLE="false",
                  POSTING_THEME="zed-dark", POSTING_THEME_DIRECTORY=str(Path(__file__).parents[1] / "themes"))

from posting.__main__ import make_posting  # noqa: E402

collection = Path(sys.argv[1]).resolve()
expected = {
    "Listar tareas": (200, "Instalar Zed"),
    "Crear tarea": (201, "Probar Posting"),
    "Iniciar sesión": (200, "demo-token"),
    "Mi perfil": (200, "demo"),
}


async def main():
    env = [str(p) for p in (collection / "dev.env", collection / "secrets.example") if p.exists()]
    app = make_posting(collection, tuple(env))
    async with app.run_test(size=(80, 45)) as pilot:
        await pilot.pause(0.5)
        assert app.theme == "zed-dark", f"tema: {app.theme}"
        screen = app.screen
        requests = {r.name: r for r in screen.collection.requests}
        assert set(requests) == set(expected), f"peticiones: {sorted(requests)}"
        for name, (status, text) in expected.items():
            previous = screen.response_area.response
            screen.load_request_model(requests[name])
            await pilot.pause(0.3)
            await pilot.press("ctrl+j")
            for _ in range(50):
                await pilot.pause(0.1)
                response = screen.response_area.response
                if response is not None and response is not previous:
                    break
            else:
                notices = [n.message for n in app._notifications]
                raise AssertionError(f"{name}: sin respuesta; avisos: {notices}")
            assert response.status_code == status and text in response.text, (
                f"{name}: {response.status_code} {response.text}")
            print(f"ok  {name}: {status}")
        if len(sys.argv) > 2:
            Path(sys.argv[2]).write_text(app.export_screenshot(), encoding="utf-8")


asyncio.run(main())
