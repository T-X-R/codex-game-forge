import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { parseDocument } from 'yaml';

test('bundled workflow catalog preserves every recorded phase, path, step and artifact requirement', async () => {
  const expected = JSON.parse(await readFile(new URL('fixtures/expected/workflow-catalog.json', import.meta.url), 'utf8'));
  const current = await readFile(new URL('../../forge/docs/workflow-catalog.yaml', import.meta.url), 'utf8');
  const parse = text => {
    const document = parseDocument(text, { uniqueKeys: true });
    assert.deepEqual(document.errors, []);
    return document.toJS();
  };
  assert.deepEqual(parse(current), expected);
  const bundled = await readFile(new URL('../resources/forge/docs/workflow-catalog.yaml', import.meta.url), 'utf8');
  assert.equal(bundled, current);
  const catalog = parse(current);
  assert.equal(Object.keys(catalog.phases).length, 7);
  assert.equal(Object.keys(catalog.paths).length, 1);
  assert.equal(catalog.paths.minimal.steps.length, 5);
});
