import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function reader() {
  const sandbox = { window: {} };
  vm.runInNewContext(await readFile(new URL('../src/room-ui.js', import.meta.url), 'utf8'), sandbox);
  return sandbox.window.RoomUI.createPadReader();
}
const pad = pressed => ({ index: 0, mapping: 'standard', connected: true,
  buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) })) });
test('standard gamepad emits fresh edges once, prioritizes Start/B and excludes unsupported mapping', async () => {
  const read = await reader();
  assert.deepEqual(Array.from(read([pad([])])), []);
  assert.deepEqual(Array.from(read([pad([0])])), [0]);
  assert.deepEqual(Array.from(read([pad([0])])), []);
  read([pad([])]);
  assert.deepEqual(Array.from(read([pad([0, 1, 9, 13])])), [9, 1, 13, 0]);
  assert.deepEqual(Array.from(read([{ ...pad([0]), index: 1, mapping: '' }])), []);
});
test('disconnect, reconnect and explicit reset do not replay held buttons', async () => {
  const read = await reader();
  read([pad([])]); read([pad([0])]); read([]);
  assert.deepEqual(Array.from(read([pad([0])])), []);
  read([pad([])]);
  assert.deepEqual(Array.from(read([pad([0])])), [0]);
  read.reset();
  assert.deepEqual(Array.from(read([pad([0])])), []);
});
