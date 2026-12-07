/**
 * Read-only enemy JSON validator; no dependencies or setup beyond Node24.
 * Usage: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node tools/j4/check-enemies.mjs fixtures/j4/enemies-valid.json
 * Input: {enemies: [{id: string, health: positive finite number}, ...]}.
 * IDs must be unique; health is enemy health points. Additional fields are ignored.
 * Stdout: one JSON result, {ok:true,enemies:count} or {ok:false,error:message}.
 * Exit 0 means valid, 1 means invalid/unreadable input or incorrect arguments.
 * On failure, correct the named item/field or file path and rerun. Inputs are
 * never changed, so recovery/undo requires no restoration.
 */
import {readFileSync} from 'node:fs';

try {
  const args = process.argv.slice(2);
  if (args.length !== 1) throw new Error('Usage: node tools/j4/check-enemies.mjs <file.json>');

  const data = JSON.parse(readFileSync(args[0], 'utf8'));
  if (data === null || typeof data !== 'object' || !Array.isArray(data.enemies)) {
    throw new Error('enemies must be an array in a JSON object');
  }

  const ids = new Set();
  for (let i = 0; i < data.enemies.length; i++) {
    const enemy = data.enemies[i];
    if (enemy === null || typeof enemy !== 'object' || Array.isArray(enemy)) {
      throw new Error(`enemies[${i}] must be an object with string id and positive numeric health`);
    }
    if (typeof enemy.id !== 'string') {
      throw new Error(`enemies[${i}].id must be a string`);
    }
    if (ids.has(enemy.id)) {
      throw new Error(`enemies[${i}].id duplicates an earlier id; use a unique string`);
    }
    if (typeof enemy.health !== 'number' || !Number.isFinite(enemy.health) || enemy.health <= 0) {
      throw new Error(`enemies[${i}].health must be a positive finite number`);
    }
    ids.add(enemy.id);
  }

  console.log(JSON.stringify({ok: true, enemies: data.enemies.length}));
} catch (error) {
  console.log(JSON.stringify({ok: false, error: error.message}));
  process.exitCode = 1;
}
