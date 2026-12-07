import { lstat, readdir, realpath } from 'node:fs/promises';
import { posix } from 'node:path';
import { StudioError } from './contract.js';
import { safePath } from './files.js';
import { readRegistry, type RegistryObservation } from './registry-reader.js';
import { readSettings } from './config.js';
import { resolveEngineRow, excludedCodeDirectories } from './engine.js';

const compare = (a: string, b: string) => Buffer.compare(Buffer.from(a), Buffer.from(b));
const types = ['levels', 'characters', 'items', 'abilities', 'dialogue', 'quests'] as const;
type ContentType = typeof types[number];
const folders: Record<ContentType, string[]> = { levels: ['levels', 'areas', 'maps', 'worlds', 'stages'], characters: ['enemies', 'characters', 'npcs'],
  items: ['items', 'equipment', 'loot'], abilities: ['abilities', 'skills', 'spells'], dialogue: ['.dialogue', '.csv', '.ink'], quests: ['quests', 'missions', 'objectives'] };
function whole(text: string) {
  if (!/^[0-9]+$/.test(text)) throw new StudioError('INVALID_ARGUMENT', 'Content counts must be nonnegative whole numbers');
  return BigInt(text);
}
function percent(numerator: bigint, denominator: bigint): string | null {
  if (denominator === 0n) return null;
  const negative = numerator < 0n, value = (negative ? -numerator : numerator) * 1000n / denominator;
  return `${negative ? '-' : ''}${value / 10n}.${value % 10n}`;
}
/** Decimal strings keep counts/arithmetic exact; the matching band is not a quality verdict. */
export function contentBand(found: string, specified: string) {
  const f = whole(found), s = whole(specified);
  const [band, rule] = s === 0n ? [null, 'specified is 0: no percentage'] : f === 0n ? ['NOT STARTED', 'found = 0']
    : f >= s ? ['COMPLETE', 'found >= specified'] : f * 2n >= s ? ['IN PROGRESS', '50% <= found/specified < 100%'] : ['EARLY', '0 < found/specified < 50%'];
  return { found: String(f), specified: String(s), band, percent: percent(f, s), rule, qualityAssessed: false };
}
export function summarizeContentGap(input: string) {
  const rows = [], excluded = []; let read = 0, specified = 0n, found = 0n, unbuilt = 0n;
  const systems = new Set<string>();
  for (const [index, raw] of input.split('\n').entries()) {
    const text = raw.replace(/\r$/, ''); if (!text) continue; read++;
    const cells = text.split('\t').map(value => value.replace(/^[\t ]+|[\t ]+$/g, ''));
    const system = cells[0] ?? '', type = cells[1] ?? '', s = cells[2] ?? '', f = cells[3] ?? '';
    const reason = cells.length < 4 ? 'fewer than 4 columns' : !/^[0-9]+$/.test(s) ? `specified is not a number: ${s}` : !/^[0-9]+$/.test(f) ? `found is not a number: ${f}` : null;
    if (reason) { excluded.push({ system, type, line: index + 1, reason }); continue; }
    const band = contentBand(f, s), ns = BigInt(s), nf = BigInt(f), gap = ns > nf ? ns - nf : 0n;
    rows.push({ system, type, line: index + 1, ...band, gap: String(gap), netGap: String(ns - nf), low: band.band === null ? null : ['NOT STARTED', 'EARLY'].includes(band.band) });
    specified += ns; found += nf; unbuilt += gap; systems.add(system);
  }
  return { read, counted: rows.length, excluded, rows, totals: { specified: rows.length ? String(specified) : null, found: rows.length ? String(found) : null,
    gap: rows.length ? String(specified - found) : null, gapPercent: rows.length ? percent(specified - found, specified) : null,
    unbuilt: rows.length ? String(unbuilt) : null, unbuiltPercent: rows.length ? percent(unbuilt, specified) : null, systems: systems.size },
    qualityAssessed: false, complete: excluded.length === 0 && rows.length > 0, exitCode: rows.length ? 0 : 3 };
}
export async function readPlannedContent(project: string) {
  const root = await realpath(project);
  if (!(await lstat(root)).isDirectory()) throw new StudioError('INVALID_ARGUMENT', 'Content registry root must be a directory');
  let registry: RegistryObservation | { registry: 'entities'; path: string; state: 'unavailable'; entries: []; diagnostics: []; reason: string };
  try { registry = await readRegistry(root, 'entities'); }
  catch (error) { registry = { registry: 'entities', path: 'design/registry/entities.yaml', state: 'unavailable', entries: [], diagnostics: [], reason: error instanceof Error ? error.message : String(error) }; }
  const rows = [], sources = new Map<string, number>(), names = new Map<string, number>(), other: string[] = [];
  let entities = 0, items = 0, deprecatedSkipped = 0, noStatus = 0, duplicateNames = 0, otherCount = 0;
  for (const entry of registry.entries) {
    if (!['entities', 'items'].includes(entry.section)) continue;
    const status = entry.fields.status === undefined || entry.fields.status === null || entry.fields.status === '' ? '-' : String(entry.fields.status);
    const source = entry.fields.source === undefined || entry.fields.source === null || entry.fields.source === '' ? '-' : String(entry.fields.source);
    const deprecated = status.toLowerCase() === 'deprecated';
    rows.push({ action: deprecated ? 'SKIPPED' : 'PLANNED', section: entry.section, name: entry.name, source, status, line: entry.line });
    if (deprecated) { deprecatedSkipped++; continue; }
    if (entry.section === 'entities') entities++; else items++;
    if (status === '-') noStatus++;
    else if (status.toLowerCase() !== 'active') { otherCount++; if (!other.includes(status)) other.push(status); }
    const key = `${entry.section}\0${entry.name}`, number = (names.get(key) ?? 0) + 1; names.set(key, number); if (number === 2) duplicateNames++;
    sources.set(source, (sources.get(source) ?? 0) + 1);
  }
  const assessed = registry.state === 'read';
  return { project: root, registry, planned: { entities: assessed ? entities : null, items: assessed ? items : null }, plannedTotal: assessed ? entities + items : null,
    deprecatedSkipped, noStatus, statusOther: { count: otherCount, values: other }, duplicateNames,
    sources: [...sources].sort(([a], [b]) => compare(a, b)).map(([source, count]) => ({ source, count })), rows,
    complete: assessed, unassessed: assessed ? [] : [{ path: registry.path, reason: registry.state === 'missing' ? 'Registry is missing' : registry.state === 'unavailable' ? registry.reason : 'Unsupported registry layout' }],
    qualityAssessed: false, exitCode: assessed ? 0 : registry.state === 'layout' ? 4 : 3 };
}
interface RootObservation { value: string | null; state: string; source: string; reason?: string }
export async function scanContentFiles(project: string, options: { engine?: string; files?: boolean } = {}) {
  const root = await realpath(project);
  if (!(await lstat(root)).isDirectory()) throw new StudioError('INVALID_ARGUMENT', 'Content scan root must be a directory');
  const { settings, warnings } = await readSettings(root, ['engine.name', 'engine.code_root', 'engine.test_root']);
  if (options.engine !== undefined) {
    const key = options.engine.toLowerCase(), name = key.startsWith('unreal') ? 'Unreal' : { godot: 'Godot', unity: 'Unity', web: 'Web' }[key];
    if (!name) throw new StudioError('INVALID_ARGUMENT', 'Engine requires godot, unity, unreal or web');
    settings['engine.name'] = { value: name, source: 'flag' };
  }
  const layout = await resolveEngineRow(root, settings) as unknown as { engine: { value: string | null; source: string }; code_root: RootObservation; asset_root: RootObservation };
  const engine = layout.engine.value?.toLowerCase() ?? null, unassessed: { path: string; reason: string }[] = [];
  const counts = Object.fromEntries(types.map(type => [type, 0])) as Record<ContentType, number>;
  const roots: { path: string; kind: string; state: string; reason?: string }[] = [], foundFiles: { type: ContentType; path: string }[] = [];
  const by = types.flatMap(type => [...folders[type], ...(type === 'items' && engine === 'unity' ? ['*Item*.asset'] : [])].map(name => ({ type, name, count: 0 })));
  const seen = new Map<string, { path: string; relative: string; kind: string }[]>();
  const result = () => {
    const complete = !!engine && roots.some(item => item.state === 'present') && !unassessed.length;
    return { project: root, engine: { name: engine, source: layout.engine.source }, codeRoot: layout.code_root, assetRoot: layout.asset_root, roots,
      scanned: seen.size, found: Object.fromEntries(types.map(type => [type, complete ? counts[type] : null])), observedFound: counts, by,
      ...(options.files ? { files: foundFiles } : {}), complete, unassessed, warnings, qualityAssessed: false,
      exitCode: !engine || !['godot', 'unity', 'unreal', 'web'].includes(engine) ? 3 : !roots.some(item => item.state === 'present') ? 4 : unassessed.length ? 3 : 0 };
  };
  if (!engine || !['godot', 'unity', 'unreal', 'web'].includes(engine)) { unassessed.push({ path: 'project.yaml', reason: 'No supported content engine is configured' }); return result(); }
  const requested = [{ path: 'assets', kind: 'assets' }, ...(engine === 'web' ? [{ path: 'data', kind: 'data' }] : [])];
  if (['godot', 'web'].includes(engine)) {
    if (layout.code_root.value && ['available', 'missing'].includes(layout.code_root.state)) requested.push({ path: layout.code_root.value, kind: 'code' });
    else unassessed.push({ path: 'engine.code_root', reason: layout.code_root.reason ?? 'Code root is unresolved' });
  } else if (layout.asset_root.value && ['available', 'missing'].includes(layout.asset_root.state)) requested.push({ path: layout.asset_root.value, kind: 'engine-assets' });
  else unassessed.push({ path: 'engine.asset_root', reason: layout.asset_root.reason ?? 'Asset root is unresolved' });
  async function walk(path: string, base: string, kind: string) {
    try {
      for (const entry of (await readdir(path === '.' ? root : await safePath(root, path), { withFileTypes: true })).sort((a, b) => compare(a.name, b.name))) {
        if (base === '.' && path === '.' && [...excludedCodeDirectories, '.godot'].includes(entry.name)) continue;
        const child = path === '.' ? entry.name : `${path}/${entry.name}`;
        if (entry.isSymbolicLink()) { unassessed.push({ path: child, reason: 'Symbolic link not followed' }); continue; }
        if (entry.isDirectory()) await walk(child, base, kind);
        else if (entry.isFile()) { const contexts = seen.get(child) ?? []; contexts.push({ path: child, relative: base === '.' ? child : child.slice(base.length + 1), kind }); seen.set(child, contexts); }
        else unassessed.push({ path: child, reason: 'Not a regular file' });
      }
    } catch (error) { unassessed.push({ path, reason: error instanceof Error ? error.message : String(error) }); }
  }
  for (const request of requested) {
    let state = 'present', reason: string | undefined;
    try {
      let absolute = root, relative = '';
      for (const segment of request.path === '.' ? [] : request.path.split('/')) {
        const names = await readdir(absolute); if (!names.includes(segment)) { state = 'absent'; break; }
        relative = relative ? `${relative}/${segment}` : segment;
        absolute = await safePath(root, relative);
      }
      if (state === 'present' && !(await lstat(absolute)).isDirectory()) { state = 'unassessed'; reason = 'Content root is not a directory'; }
    } catch (error) { state = 'unassessed'; reason = error instanceof Error ? error.message : String(error); }
    roots.push({ ...request, state, ...(reason ? { reason } : {}) });
    if (state === 'present') await walk(request.path, request.path, request.kind);
    else if (reason) unassessed.push({ path: request.path, reason });
  }
  const extok = (type: ContentType, ext: string) => engine === 'unreal' ? ext === 'uasset' : engine === 'unity' ? ['json', 'yaml', 'asset', 'prefab'].includes(ext)
    : (type === 'characters' ? ['json', 'tres', 'asset', 'yaml', 'tscn', 'prefab'] : type === 'quests' ? ['json', 'yaml'] : ['json', 'tres', 'asset']).includes(ext);
  for (const [path, contexts] of [...seen].sort(([a], [b]) => compare(a, b))) for (const type of types) {
    const groups = new Set<string>(); let matched = false;
    for (const context of contexts) {
      const parts = context.relative.split('/'), name = parts.at(-1)!, dirs = parts.slice(0, -1).map(part => part.toLowerCase()), ext = posix.extname(name).slice(1).toLowerCase();
      const code = engine === 'godot' && context.kind === 'code';
      if (type === 'levels' && engine !== 'web') {
        if (ext !== ({ godot: 'tscn', unity: 'unity', unreal: 'umap' }[engine])) continue;
        matched = true; for (const dir of dirs) if (folders[type].includes(dir)) groups.add(dir);
      } else if (type === 'dialogue') {
        if (code || !['dialogue', 'csv', 'ink'].includes(ext)) continue;
        matched = true; groups.add('.' + ext);
      } else {
        if (code && type !== 'characters') continue;
        const eligible = context.kind === 'assets' ? dirs[0] === 'data' ? dirs.slice(1) : [] : dirs;
        if (extok(type, ext)) for (const dir of eligible) if (folders[type].includes(dir)) { matched = true; groups.add(dir); }
        if (engine === 'unity' && type === 'items' && context.kind === 'engine-assets' && ext === 'asset' && name.includes('Item')) { matched = true; groups.add('*Item*.asset'); }
      }
    }
    if (matched) { counts[type]++; foundFiles.push({ type, path }); for (const row of by) if (row.type === type && groups.has(row.name)) row.count++; }
  }
  if (!roots.some(item => item.state === 'present')) unassessed.push({ path: '.', reason: 'None of the content roots exists; nothing was scanned' });
  return result();
}
