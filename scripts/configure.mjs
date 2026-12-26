// Añade o quita la tarea y el atajo de Posting en la configuración de Zed, conservando comentarios y formato.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { applyEdits, modify, parse, printParseErrorCode } from "jsonc-parser";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const slash = (path) => path.replaceAll("\\", "/");

export const apiTask = {
  label: "Posting (API)",
  command: "powershell",
  args: ["-NoLogo", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", slash(join(root, "bin", "api-client.ps1"))],
  reveal: "always",
  reveal_target: "center",
  hide: "on_success",
  // Cada apertura usa su propia pestaña, para no cerrar una con cambios sin guardar.
  use_new_terminal: true,
  allow_concurrent_runs: true,
  show_summary: false,
  show_command: false,
};
export const keyBlock = {
  context: "Workspace",
  bindings: {
    "ctrl-k a p": ["task::Spawn", { task_name: apiTask.label, reveal_target: "center" }],
  },
};

function read(text, name) {
  const errors = [];
  const value = parse(text, errors, { allowTrailingComma: true });
  if (errors.length) {
    throw new Error(`${name} no es JSON válido (${printParseErrorCode(errors[0].error)}); no se ha cambiado nada`);
  }
  return value;
}

function set(text, path, value, options = {}) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  return applyEdits(text, modify(text, path, value, {
    formattingOptions: { insertSpaces: true, tabSize: 2, eol },
    ...options,
  }));
}

function append(text, list, item) {
  return list.some((entry) => isDeepStrictEqual(entry, item))
    ? text
    : set(text, [list.length], item, { isArrayInsertion: true });
}

function removeItem(text, list, item) {
  const index = list.findIndex((entry) => isDeepStrictEqual(entry, item));
  return index < 0 ? text : set(text, [index], undefined);
}

export function install(keymapText, tasksText) {
  return {
    keymap: append(keymapText, read(keymapText, "keymap.json"), keyBlock),
    tasks: append(tasksText, read(tasksText, "tasks.json"), apiTask),
  };
}

export function uninstall(keymapText, tasksText) {
  return {
    keymap: removeItem(keymapText, read(keymapText, "keymap.json"), keyBlock),
    tasks: removeItem(tasksText, read(tasksText, "tasks.json"), apiTask),
  };
}

function main(action) {
  if (action !== "install" && action !== "uninstall") {
    throw new Error("Uso: node scripts/configure.mjs install|uninstall");
  }
  if (process.platform !== "win32") throw new Error("Por ahora solo funciona en Windows");
  const zed = join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), "Zed");
  const files = { keymap: join(zed, "keymap.json"), tasks: join(zed, "tasks.json") };
  const load = (path, empty) => (existsSync(path) ? readFileSync(path, "utf8") : empty);
  const before = {
    keymap: load(files.keymap, "[]\n"),
    tasks: load(files.tasks, "[]\n"),
  };
  const after = (action === "install" ? install : uninstall)(before.keymap, before.tasks);

  mkdirSync(zed, { recursive: true });
  const stamp = new Date().toISOString().replaceAll(/[:.]/g, "-");
  for (const name of ["keymap", "tasks"]) {
    if (after[name] === before[name]) continue;
    if (existsSync(files[name])) {
      const backup = `${files[name]}.${stamp}.bak`;
      copyFileSync(files[name], backup);
      console.log(`Copia: ${backup}`);
    }
    writeFileSync(files[name], after[name]);
    console.log(`Actualizado: ${files[name]}`);
  }
  console.log(action === "install" ? "Integración instalada." : "Integración retirada.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
