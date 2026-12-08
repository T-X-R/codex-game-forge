import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Fixed expected outputs for Forge behavior regression tests.
export function expectedResult(suite, key, root) {
  const id = createHash('sha256').update(JSON.stringify(key)).digest('hex');
  const cases = JSON.parse(readFileSync(new URL(`expected/${suite}.json`, import.meta.url), 'utf8'));
  if (!cases[id]) throw new Error(`Missing expected result: ${suite}/${id}`);
  return { ...cases[id], stdout: cases[id].stdout.replaceAll('<PROJECT>', root),
    stderr: cases[id].stderr.replaceAll('<PROJECT>', root) };
}
