//fuente:chatgpt
import { test } from "node:test";
import assert from "node:assert/strict";
import { createTaskQueue } from "../src/services/storage/task-queue.ts";

test("dos registros simultáneos conservan ambos cambios", async () => {
  const enqueue = createTaskQueue();
  let records = [];
  const add = (id) => enqueue(async () => {
    const next = [...records, id];
    await new Promise((resolve) => setImmediate(resolve));
    records = next;
  });
  await Promise.all([add("primera"), add("segunda")]);
  assert.deepEqual(records, ["primera", "segunda"]);
});

test("un error de almacenamiento no bloquea los siguientes intentos", async () => {
  const enqueue = createTaskQueue();
  const failed = enqueue(async () => { throw new Error("Sin espacio"); });
  const retry = enqueue(async () => "guardado");
  await assert.rejects(failed, /Sin espacio/);
  assert.equal(await retry, "guardado");
});
