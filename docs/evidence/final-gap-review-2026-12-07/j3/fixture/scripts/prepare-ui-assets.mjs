import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const budgetBytes = 4096;
const mappings = [
  ['assets/source/courier-badge.svg', 'assets/art/icons/ui_courier_badge.svg'],
  ['assets/source/health.svg', 'assets/art/icons/ui_health.svg'],
];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function attributes(text, allowed) {
  const values = new Map();
  const pattern = /\s+([A-Za-z][A-Za-z0-9]*)="([^"<>]*)"/gy;
  let offset = 0;
  while (offset < text.trimEnd().length) {
    pattern.lastIndex = offset;
    const match = pattern.exec(text);
    if (!match || !allowed.includes(match[1]) || values.has(match[1])) {
      throw new Error('Unsupported or duplicate SVG attributes');
    }
    values.set(match[1], match[2]);
    offset = pattern.lastIndex;
  }
  return values;
}

// Deliberately bounded to the supplied flat, self-closing path SVGs; not an SVG schema/parser.
export function validateSvg(bytes) {
  if (bytes.length > budgetBytes) throw new Error('SVG exceeds 4096-byte budget');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const svg = /^\s*<svg(\s[^<>]*)>([\s\S]*)<\/svg>\s*$/.exec(text);
  if (!svg) throw new Error('Expected static SVG root and closing tag');
  const attrs = attributes(svg[1], ['xmlns', 'width', 'height', 'viewBox']);
  if (attrs.get('xmlns') !== 'http://www.w3.org/2000/svg') throw new Error('Invalid SVG namespace');
  if (attrs.get('width') !== '32' || attrs.get('height') !== '32') {
    throw new Error('SVG width and height must be exactly 32');
  }
  if (attrs.get('viewBox') !== '0 0 32 32') throw new Error('SVG viewBox must be exactly 0 0 32 32');
  const paths = /\s*<path(\s[^<>]*?)\/>/gy;
  let offset = 0, count = 0;
  while (offset < svg[2].trimEnd().length) {
    paths.lastIndex = offset;
    const path = paths.exec(svg[2]);
    if (!path) throw new Error('Unsupported SVG content; expected self-closing paths');
    const attrs = attributes(path[1], ['d', 'fill', 'stroke']);
    if (!attrs.get('d') || !/^(none|#[0-9a-fA-F]{6})$/.test(attrs.get('fill') ?? '') ||
      (attrs.has('stroke') && !/^#[0-9a-fA-F]{6}$/.test(attrs.get('stroke')))) {
      throw new Error('Invalid supported SVG path attributes');
    }
    offset = paths.lastIndex;
    count++;
  }
  if (!count) throw new Error('SVG has no supported paths');
  return { format: 'svg', width: 32, height: 32, viewBox: '0 0 32 32', bytes: bytes.length, sha256: sha256(bytes) };
}

export async function prepareUiAssets() {
  const inputs = await Promise.all(mappings.map(async ([source, output]) => {
    const bytes = await readFile(new URL(source, root));
    return { source, output, bytes, metadata: validateSvg(bytes) };
  }));
  // Validate every input before writing either output. Source buffers are never transformed.
  await mkdir(new URL('assets/art/icons/', root), { recursive: true });
  const assets = [];
  for (const input of inputs) {
    await writeFile(new URL(input.output, root), input.bytes);
    const output = await readFile(new URL(input.output, root));
    if (!output.equals(input.bytes)) throw new Error(`Output differs from source: ${input.output}`);
    assets.push({ source: input.source, output: input.output, ...input.metadata, outputSha256: sha256(output) });
  }
  return { budgetBytes, validation: 'bounded_static_svg', assets };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.length !== 2) throw new Error('This fixed two-asset pipeline takes no arguments');
    console.log(JSON.stringify(await prepareUiAssets(), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
