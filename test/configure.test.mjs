import assert from "node:assert/strict";
import { test } from "node:test";
import { parse } from "jsonc-parser";
import { apiTask, install, keyBlock, uninstall } from "../scripts/configure.mjs";

const json = (text) => parse(text, [], { allowTrailingComma: true });
const keymap = `[
  // propio
  { "bindings": { "ctrl-1": "a::B" } },
]
`;
const tasks = `[
  // propia
  { "label": "build", "command": "make" },
]
`;

test("instala sin perder comentarios ni entradas", () => {
  const out = install(keymap, tasks);
  assert.match(out.keymap, /\/\/ propio/);
  assert.match(out.tasks, /\/\/ propia/);
  assert.deepEqual(json(out.keymap), [...json(keymap), keyBlock]);
  assert.deepEqual(json(out.tasks), [...json(tasks), apiTask]);
});

test("reinstalar no duplica", () => {
  const once = install(keymap, tasks);
  assert.deepEqual(install(once.keymap, once.tasks), once);
});

test("desinstalar recupera las entradas originales", () => {
  const out = install(keymap, tasks);
  const back = uninstall(out.keymap, out.tasks);
  assert.deepEqual(json(back.keymap), json(keymap));
  assert.deepEqual(json(back.tasks), json(tasks));
});

test("rechaza JSON roto", () => {
  assert.throws(() => install("[ roto", "[]"), /no es JSON válido/);
});
