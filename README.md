# zed-posting

**Español** | [English](README.en.md)

[Posting](https://github.com/darrenburns/posting), un cliente HTTP tipo Postman, en una pestaña de Zed (Windows).

## Instalar

Requiere Node 22.19 o posterior y [uv](https://docs.astral.sh/uv/).

    uv tool install posting
    npm install
    npm run setup

`npm run setup` añade una tarea a `tasks.json` y un atajo a `keymap.json` de Zed, con copia previa.

Si mueves esta carpeta, ejecuta `npm run remove` antes y `npm run setup` después.

## Usar

Pulsa `Ctrl+K A P`, o ejecuta `task: spawn` y elige `Posting (API)`. Cada vez se abre una pestaña nueva, que se cierra al salir.

Las peticiones se guardan en la carpeta `api/` del proyecto abierto. Si no existe, se pregunta antes de crearla.

- `Ctrl+J`: enviar
- `Ctrl+S`: guardar
- `Ctrl+N`: petición nueva
- `Ctrl+H`: mostrar u ocultar la colección
- `F1`: ayuda
- `Ctrl+C`: salir

También funciona el ratón.

## Personalizar los colores

El tema está en `themes/zed-dark.yaml`. Si guardas cambios con Posting abierto, los colores se actualizan al momento. Usa colores hexadecimales entre comillas, porque `#` inicia un comentario en YAML.

### Colores principales

- `background`: fondo general
- `surface`: fondo de la barra lateral, los campos y la línea activa
- `panel`: fondo de las zonas destacadas, como la barra inferior
- `primary`: método GET, petición seleccionada y claves JSON
- `secondary`: color de apoyo; se usa en los números JSON
- `accent`: botón Send, textos JSON y atajos de la barra inferior
- `success`: respuestas correctas, método POST y variables definidas
- `warning`: avisos
- `error`: errores y variables sin definir
- `dark`: `true` para temas oscuros, `false` para claros

Por ejemplo, para un fondo más oscuro:

    background: '#1E1E1E'
    surface: '#252526'
    panel: '#333333'

### Colores de detalle

Son opcionales. En `zed-dark.yaml` están a `null` o `{}` para que se deduzcan de los principales. Para elegirlos tú, sustituye esas líneas por los bloques que quieras:

    url:
      base: '#9CDCFE'
      protocol: '#C586C0'
    variable:
      resolved: '#6A9955'
      unresolved: '#F44747'
    method:              # también: patch, options, head
      get: '#4FC1FF'
      post: '#6A9955'
      put: '#D7BA7D'
      delete: '#F44747'
    syntax:
      json_key: '#9CDCFE'
      json_string: '#CE9178'
      json_number: '#B5CEA8'
      json_boolean: '#569CD6'
      json_null: '#569CD6'
    text_area:
      selection: 'on #264F78'

No repitas una clave: si añades `method:` con colores, borra `method: null`.

### Crear otro tema

1. Copia `themes/zed-dark.yaml` como `themes/mi-tema.yaml`.
2. Cambia dentro `name: zed-dark` por `name: mi-tema`.
3. Escribe `theme: mi-tema` en `%USERPROFILE%\.config\posting\config.yaml`.
4. Vuelve a abrir Posting.

En el paso 3 también puedes poner un tema incluido en Posting: `galaxy`, `nebula`, `sunset`, `aurora`, `nautilus`, `cobalt`, `twilight`, `hacker`, `manuscript` (claro), `hypernova` o `synthwave`. Para volver a `zed-dark`, borra esa línea.

## Entornos y secretos

Se cargan en este orden; si una variable se repite, gana la última:

1. `api/base.env`: valores comunes.
2. `api/dev.env`, `api/prod.env`...: si hay varios, se pregunta cuál usar.
3. `api/.env`: secretos. Debe estar en `api/.gitignore`; si la carpeta se crea al abrir Posting, ya lo añade.

En las peticiones se usan como `$BASE_URL`. Si falta una variable, la petición no se envía. También se sustituyen en la descripción, así que evita el signo `$` ahí.

## Importar

    posting import --type postman coleccion.json -o api
    posting import --type openapi openapi.yaml -o api

La importación es experimental. Posting 2.11 cambia los nombres en mayúsculas (`BASE_URL` pasa a `B_A_S_E__U_R_L`) tanto en las peticiones como en el archivo `.env`, así que siguen funcionando. Para importar un comando curl, pégalo en la barra de URL.

## Probar el ejemplo

1. Copia `examples/api` como `api` en otro proyecto, y `api/secrets.example` como `api/.env`.
2. Ejecuta `npm run demo:api` en esta carpeta y déjalo en marcha.
3. Abre Posting en ese proyecto y elige el entorno `dev`.
4. Envía "Iniciar sesión" antes que "Mi perfil": guarda el token que usa la segunda.

## Pruebas

    npm test

Con `npm run demo:api` en marcha, en PowerShell:

    & "$(uv tool dir)\posting\Scripts\python.exe" test/posting-smoke.py examples/api

## Desinstalar

    npm run remove
    uv tool uninstall posting

Las carpetas `api/` de tus proyectos se conservan.

## Licencia

[MIT](LICENSE). Posting se instala aparte y tiene su propia licencia (Apache 2.0).
