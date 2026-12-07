import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { prepareUiAssets, validateSvg } from '../scripts/prepare-ui-assets.mjs';

const badge = await readFile(new URL('../assets/source/courier-badge.svg', import.meta.url));
const health = await readFile(new URL('../assets/source/health.svg', import.meta.url));
const changed = (before, after) => Buffer.from(badge.toString().replace(before, after));

test('supplied vectors report actual bytes, exact geometry and content hashes', () => {
  for (const source of [badge, health]) {
    assert.deepEqual(validateSvg(source), {
      format: 'svg', width: 32, height: 32, viewBox: '0 0 32 32',
      bytes: source.length, sha256: createHash('sha256').update(source).digest('hex'),
    });
  }
});

test('wrong or missing intrinsic dimensions are rejected', () => {
  for (const source of [changed('width="32"', 'width="64"'),
    changed('height="32"', 'height="31"'), changed(' width="32"', '')]) {
    assert.throws(() => validateSvg(source), /width and height must be exactly 32/);
  }
});

test('viewBox must match the supplied exact 32x32 coordinate system', () => {
  assert.throws(() => validateSvg(changed('0 0 32 32', '1 0 32 32')), /viewBox/);
  assert.throws(() => validateSvg(changed('viewBox="0 0 32 32"', 'viewbox="0 0 32 32"')), /SVG attributes|viewBox/);
});

test('non-SVG, wrong namespace and malformed or unsupported markup are rejected', () => {
  for (const source of [Buffer.from('not an SVG'),
    changed('http://www.w3.org/2000/svg', 'http://example.invalid/svg'),
    changed('</svg>', ''), changed('<path ', '<script '),
    changed(' width="32"', ' width="32" width="32"'),
    changed(' fill="#D9A441"', ' fill="#D9A441" onclick="bad()"')]) {
    assert.throws(() => validateSvg(source), /SVG/);
  }
});

test('4096-byte SVG budget is inclusive and measured as actual buffer bytes', () => {
  const atLimit = Buffer.concat([badge, Buffer.alloc(4096 - badge.length, 32)]);
  assert.equal(validateSvg(atLimit).bytes, 4096);
  assert.throws(() => validateSvg(Buffer.concat([atLimit, Buffer.from(' ')])), /4096-byte budget/);
});

test('processing preserves sources and outputs exactly and returns deterministic metadata', async () => {
  const first = await prepareUiAssets();
  assert.deepEqual(await prepareUiAssets(), first);
  assert.deepEqual(first.assets.map(asset => asset.output), [
    'assets/art/icons/ui_courier_badge.svg', 'assets/art/icons/ui_health.svg',
  ]);
  for (const [index, source] of [badge, health].entries()) {
    const asset = first.assets[index];
    const output = await readFile(new URL(`../${asset.output}`, import.meta.url));
    assert.deepEqual(output, source);
    assert.deepEqual(await readFile(new URL(`../${asset.source}`, import.meta.url)), source);
    assert.equal(asset.sha256, createHash('sha256').update(output).digest('hex'));
    assert.equal(asset.bytes, output.length);
  }
});
