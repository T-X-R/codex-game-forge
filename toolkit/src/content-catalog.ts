import { readFile, readdir, stat } from 'node:fs/promises';
import { parseDocument } from 'yaml';
import { safePath } from './files.js';

const catalogPath = 'verification/catalog.yaml';
type Row = Record<string, unknown>;
const mapping = (value: unknown): value is Row => !!value && typeof value === 'object' && !Array.isArray(value);

/** Validate current Forge entrypoints and their specifications; no behavioral verdict is inferred. */
export async function inspectCatalog(root: string) {
  const issues: { path: string; code: string; message: string }[] = [];
  const counts = { skills: 0, agents: 0 };
  const add = (code: string, message: string) => issues.push({ path: catalogPath, code, message });
  const result = () => ({ status: issues.length ? 'invalid' as const : 'valid' as const, counts,
    behaviorVerified: false as const, issues });
  async function file(path: string) {
    try { return (await stat(await safePath(root, path))).isFile(); } catch { return false; }
  }
  let catalog: Row;
  try {
    const document = parseDocument(await readFile(await safePath(root, catalogPath), 'utf8'), { uniqueKeys: true });
    if (document.errors.length) throw document.errors[0];
    const value: unknown = document.toJS({ maxAliasCount: 20 });
    if (!mapping(value) || value.version !== 1) throw new Error('Expected Forge catalog version 1');
    catalog = value;
  } catch (error) { add('INVALID_CATALOG', (error as Error).message); return result(); }
  for (const kind of ['skills', 'agents'] as const) {
    const rows = catalog[kind];
    if (!Array.isArray(rows) || !rows.length || rows.some(row => !mapping(row))) {
      add('INVALID_CATALOG', `${kind} must be a nonempty array of mappings`); continue;
    }
    const targets = new Set<string>(), names = new Set<string>();
    counts[kind] = rows.length;
    for (const row of rows as Row[]) {
      const { name, target, spec, category } = row;
      if (typeof name !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
        add('INVALID_CATALOG', `${kind}: invalid name`); continue;
      }
      if (names.has(name)) add('DUPLICATE_NAME', `${kind}:${name}`);
      names.add(name);
      const expected = kind === 'skills' ? `.agents/skills/game-forge-${name}/SKILL.md` : `.codex/agents/game-forge-${name}.toml`;
      if (target !== expected) add('INVALID_TARGET', `${name}: expected ${expected}`);
      targets.add(expected);
      if (!await file(expected)) add('MISSING_TARGET', `${name}: ${expected}`);
      if (typeof spec !== 'string' || !spec.startsWith('verification/') || !await file(spec)) add('MISSING_SPEC', `${name}: readable Forge specification required`);
      if (typeof category !== 'string' || !category.trim()) add('MISSING_CATEGORY', `${name}: category required`);
    }
    const prefix = kind === 'skills' ? '.agents/skills' : '.codex/agents';
    try {
      for (const entry of await readdir(await safePath(root, prefix), { withFileTypes: true })) {
        if (!(kind === 'skills' ? entry.isDirectory() : entry.name.endsWith('.toml'))) continue;
        const path = `${prefix}/${entry.name}${kind === 'skills' ? '/SKILL.md' : ''}`;
        if (!targets.has(path)) add('UNTRACKED_TARGET', path);
      }
    } catch (error) { add('MISSING_CONTENT_TREE', (error as Error).message); }
  }
  return result();
}
