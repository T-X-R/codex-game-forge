import { readFile, realpath, stat } from 'node:fs/promises';
import { basename } from 'node:path';
import { StudioError } from './contract.js';
import { hash, safePath } from './files.js';
import { applyInstall, describePlan, type InstallPlan } from './install.js';
import { metadata } from './metadata.js';
import { prototypeName } from './prototype.js';
import { resourcePath } from './resources.js';

type Row = string[];
type Literal = { start: number; end: number; value?: string | number | boolean | null; fields?: Map<string, Literal>; items?: Literal[] };
const number = /^[-+]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)$/;
function invalid(message: string): never { throw new StudioError('INVALID_ARGUMENT', message); }
function day(value?: unknown) {
  const on = value ?? new Date().toISOString().slice(0, 10);
  if (typeof on !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(on) || !Number.isFinite(Date.parse(on)) || new Date(on).toISOString().slice(0, 10) !== on) invalid('today requires a real ISO date');
  return on;
}
async function text(project: string, path: string) {
  try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await readFile(await safePath(project, path))); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    if (error instanceof TypeError) throw new StudioError('ASSESSMENT_INCOMPLETE', `Invalid UTF-8: ${path}; nothing rewritten`, 3);
    throw error;
  }
}

/** Deliberately accepts only literal data, never JavaScript expressions or execution. */
export function configLiteral(source: string, json: boolean): Literal {
  if (source.length > 1024 * 1024) throw new Error('Configuration exceeds the 1 MiB static parsing limit');
  if (json) JSON.parse(source.replace(/^\uFEFF/, ''));
  let i = 0, count = 0;
  function trivia() {
    while (i < source.length) {
      if (/\s/.test(source[i]!)) { i++; continue; }
      if (!json && source.startsWith('//', i)) { const end = source.indexOf('\n', i); i = end < 0 ? source.length : end + 1; continue; }
      if (!json && source.startsWith('/*', i)) { const end = source.indexOf('*/', i + 2); if (end < 0) throw new Error('Unclosed comment'); i = end + 2; continue; }
      break;
    }
  }
  function string(): string {
    const quote = source[i++]!; let value = '';
    while (i < source.length) {
      const c = source[i++]!;
      if (c === quote) return value;
      if (c.charCodeAt(0) < 32) throw new Error('Control character in string');
      if (c !== '\\') { value += c; continue; }
      const escaped = source[i++]!;
      const escapes: Record<string, string> = { "'": "'", '"': '"', '\\': '\\', '/': '/', n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };
      if (Object.hasOwn(escapes, escaped)) value += escapes[escaped];
      else if (escaped === 'u' && /^[\da-f]{4}$/i.test(source.slice(i, i + 4))) { value += String.fromCharCode(parseInt(source.slice(i, i + 4), 16)); i += 4; }
      else throw new Error('Unsupported string escape');
    }
    throw new Error('Unclosed string');
  }
  function value(depth = 0): Literal {
    if (depth > 32 || ++count > 10000) throw new Error('Configuration exceeds static nesting/item limit');
    trivia(); const start = i, c = source[i];
    if (c === '{' || c === '[') {
      i++; const fields = c === '{' ? new Map<string, Literal>() : undefined, items: Literal[] = [];
      const end = c === '{' ? '}' : ']'; trivia();
      while (source[i] !== end) {
        if (i >= source.length) throw new Error('Unclosed data literal');
        if (fields) {
          let key: string;
          if (source[i] === '"' || (!json && source[i] === "'")) key = string();
          else { const m = /^[A-Za-z_$][\w$]*/.exec(source.slice(i)); if (!m) throw new Error('Unsupported object key'); key = m[0]; i += key.length; }
          if (fields.has(key)) throw new Error(`Duplicate property: ${key}`);
          trivia(); if (source[i++] !== ':') throw new Error('Only explicit literal properties are supported');
          fields.set(key, value(depth + 1));
        } else items.push(value(depth + 1));
        trivia(); if (source[i] === end) break;
        if (source[i++] !== ',') throw new Error('Computed values, calls and expressions are not supported');
        trivia();
      }
      i++; return { start, end: i, fields, ...(fields ? {} : { items }) };
    }
    if (c === '"' || (!json && c === "'")) return { start, value: string(), end: i };
    const token = /^(?:[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|true\b|false\b|null\b)/.exec(source.slice(i))?.[0];
    if (!token) throw new Error('Only literal numbers, strings, booleans, null, arrays and objects are supported');
    if (/^[-+]?0[0-9]/.test(token)) throw new Error('Legacy leading-zero numeric syntax is not supported');
    i += token.length;
    const parsed = token === 'null' ? null : token === 'true' ? true : token === 'false' ? false : Number(token);
    if (typeof parsed === 'number' && !Number.isFinite(parsed)) throw new Error('Nonfinite number');
    return { start, end: i, value: parsed };
  }
  trivia();
  if (!json) {
    const prefix = /^window\s*\.\s*CONFIG\s*=\s*/.exec(source.slice(i));
    if (!prefix) throw new Error('Expected a single window.CONFIG literal assignment');
    i += prefix[0].length;
  }
  const result = value(); trivia();
  if (!json && source[i] === ';') { i++; trivia(); }
  if (i !== source.length || !result.fields) throw new Error('Additional code or non-object configuration is not supported');
  return result;
}
function slider(entry: Literal | undefined, source: string) {
  if (!entry?.fields || /[\r\n]/.test(source.slice(entry.start, entry.end))) return null;
  const fields = ['value', 'min', 'max', 'step'].map(key => entry.fields!.get(key));
  if (fields.some(field => !field || typeof field.value !== 'number' || !number.test(source.slice(field.start, field.end)))) return null;
  const [value, min, max, step] = fields as [Literal, Literal, Literal, Literal];
  if (Number(min.value) > Number(max.value) || Number(step.value) <= 0) return null;
  return { value, min, max, step };
}
async function load(projectInput: string, folder: string) {
  const project = await realpath(projectInput), base = folder === '.' ? project : await safePath(project, folder);
  if (!(await stat(base)).isDirectory()) invalid('Tune folder must be a directory');
  const relative = (file: string) => folder === '.' ? file : `${folder}/${file}`;
  let configPath = relative('config.js'), source = await text(project, configPath), grown = false;
  if (source === null) { configPath = relative('data/config.json'); source = await text(project, configPath); grown = true; }
  if (source === null) throw new StudioError('ASSESSMENT_INCOMPLETE', 'No config.js or data/config.json in the selected game', 3);
  return { project, folder, name: basename(base), relative, configPath, source, grown, logPath: relative(grown ? 'design/feel-log.md' : 'feel-log.md') };
}
export async function readPrototypeTune(project: string, folder: string) {
  const data = await load(project, folder), rows: Row[] = [['game', data.name]], sliders: { key: string; value: number; min: number; max: number; step: number }[] = [];
  let reason: string | undefined;
  try {
    for (const [key, entry] of configLiteral(data.source, data.grown).fields!) {
      const parsed = slider(entry, data.source);
      if (parsed) { const v = { key, value: Number(parsed.value.value), min: Number(parsed.min.value), max: Number(parsed.max.value), step: Number(parsed.step.value) }; sliders.push(v); rows.push(['value', key, String(v.value), String(v.min), String(v.max), String(v.step)]); }
      else if (entry.fields?.get('options')?.items) rows.push(['pick', key, String(entry.fields.get('value')?.value ?? '')]);
      else rows.push(['unreadable', key]);
    }
  } catch (error) { reason = (error as Error).message; rows.push(['not_assessed', reason]); }
  return { project: data.project, configPath: data.configPath, configHash: hash(data.source), rows, sliders, reason, exitCode: reason ? 3 : 0, qualityAssessed: false };
}
function request(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid('Tune request must be an object');
  const r = value as Record<string, unknown>;
  if (Object.keys(r).some(key => !['schemaVersion', 'lines', 'why', 'said', 'widen', 'today'].includes(key))) invalid('Unexpected tune request field');
  if (r.schemaVersion !== 1 || !Array.isArray(r.lines) || !r.lines.length || r.lines.some(line => typeof line !== 'string' || /[\r\n\0]/.test(line))) invalid('Expected schemaVersion:1 and a nonempty lines array without embedded newlines');
  if (r.why !== undefined && (typeof r.why !== 'string' || /\0/.test(r.why))) invalid('why must be text without NUL');
  for (const key of ['said', 'widen']) if (r[key] !== undefined && typeof r[key] !== 'boolean') invalid(`${key} must be boolean`);
  return { lines: (r.lines as string[]).map(line => line.trim()), why: (r.why as string | undefined)?.replace(/[\r\n]/g, ' ') ?? '', said: r.said === true, widen: r.widen === true, today: day(r.today) };
}
function logHeader(page: string | null, name: string, grown: boolean, today: string) {
  const title = /<title>(.*)<\/title>/.exec(page?.replaceAll('\r', '') ?? '')?.[1]
    ?.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&') || name;
  const head = `# Feel log: ${title}`;
  if (grown) return head;
  const lines = (page ?? '').replaceAll('\r', '').split('\n').slice(0, 8);
  return ['<!-- PROTOTYPE - NOT FOR PRODUCTION -->', lines.find(line => /^<!-- Question: .* -->$/.test(line)), lines.find(line => /^<!-- Date: .* -->$/.test(line)) ?? `<!-- Date: ${today} -->`, head].filter(Boolean).join('\n');
}
export async function planPrototypeTune(projectInput: string, folder: string, input: unknown) {
  const r = request(input), data = await load(projectInput, folder);
  const plan: InstallPlan = { project: data.project, version: metadata.version, changes: [] }, rows: Row[] = [['game', data.name]];
  const log = await text(data.project, data.logPath), page = await text(data.project, data.relative('index.html'));
  let after = data.source, reason: string | undefined, exitCode = 0;
  const logs: string[] = [];
  const tail = r.why ? `"${r.why}" (${r.said ? 'you asked' : 'tuned in the panel'})` : r.said ? 'you asked' : 'tuned in the panel';
  const other = r.lines.find(line => line.startsWith('Tuned in the panel: ') && line.slice(20) !== data.name);
  if (other) { rows.push(['other_game', other.slice(20)]); exitCode = 4; }
  else try {
    configLiteral(after, data.grown);
    for (const line of r.lines) {
      if (!line || line.startsWith('Tuned in the panel: ')) continue;
      const parts = line.split(/[ \t]+/), [key, from, arrow, to] = parts;
      const validKey = key !== undefined && /^[A-Za-z_][A-Za-z0-9_]*$/.test(key);
      const entry = validKey ? configLiteral(after, data.grown).fields!.get(key) : undefined;
      if (parts.length === 4 && validKey && ['→', '->'].includes(arrow!) && /^[A-Za-z0-9_-]+$/.test(to!) && !number.test(to!) && entry?.fields?.get('options')?.items) { rows.push(['pick', key, to!]); continue; }
      if (parts.length !== 4 || !validKey || !['→', '->'].includes(arrow!) || !number.test(from!) || !number.test(to!) || !Number.isFinite(Number(from)) || !Number.isFinite(Number(to))) { rows.push(['bad_line', line]); continue; }
      if (!entry) { rows.push(['unknown', key]); continue; }
      const fields = slider(entry, after);
      if (!fields) { rows.push(['unreadable', key]); continue; }
      const raw = (node: Literal) => after.slice(node.start, node.end);
      const current = raw(fields.value), low = raw(fields.min), high = raw(fields.max);
      if (Number(to) === Number(current)) { rows.push(['same', key, current]); continue; }
      if (Number(from) !== Number(current)) { rows.push(['moved', key, from!, current, to!]); continue; }
      const outside = Number(to) < Number(low) || Number(to) > Number(high);
      if (outside && !r.widen) { rows.push(['out_of_range', key, to!, low, high]); continue; }
      const literal = (value: string) => data.grown || /^[-+]?0[0-9]/.test(value) ? JSON.stringify(Number(value)) : value;
      const changes = [{ node: fields.value, value: literal(to!) }];
      if (outside) {
        const lo = Number(to) < Number(low) ? to! : low, hi = Number(to) > Number(high) ? to! : high;
        changes.push({ node: fields.min, value: literal(lo) }, { node: fields.max, value: literal(hi) });
        rows.push(['widened', key, `${low},${high}`, `${lo},${hi}`]);
        logs.push(`- ${r.today} · ${key} range ${low} to ${high} → ${lo} to ${hi} · ${tail}`);
      }
      // Replace only parsed numeric spans; preserve comments, surrounding bytes and line endings.
      for (const change of changes.sort((a, b) => b.node.start - a.node.start)) after = after.slice(0, change.node.start) + change.value + after.slice(change.node.end);
      if (outside && !data.grown) {
        const updated = configLiteral(after, false).fields!.get(key)!;
        const end = after.indexOf('\n', updated.end), lineEnd = end < 0 ? after.length : end;
        const suffix = after.slice(updated.end, lineEnd);
        // Annotate only an ordinary end-of-entry line; preserve block comments and
        // compact multi-entry lines verbatim instead of guessing where a comment ends.
        const ending = /^[ \t]*,?[ \t]*(\/\/[^\r\n]*)?\r?$/.exec(suffix);
        if (ending && !ending[1]?.includes('range:')) {
          const mark = ending[1] ? '; range: widened' : ' // range: widened';
          const at = lineEnd > 0 && after[lineEnd - 1] === '\r' ? lineEnd - 1 : lineEnd;
          after = after.slice(0, at) + mark + after.slice(at);
        }
      }
      rows.push(['set', key, current, to!]); logs.push(`- ${r.today} · ${key} ${current} → ${to} · ${tail}`);
    }
    rows.push(['log', data.grown ? 'design/feel-log.md' : 'feel-log.md', String(logs.length)]);
    if (logs.length) {
      configLiteral(after, data.grown); // Do not publish a transformation outside the accepted grammar.
      const eol = log?.split('\n')[0]?.endsWith('\r') ? '\r\n' : '\n';
      const base = log === null || log === '' ? `${logHeader(page, data.name, data.grown, r.today)}\n\n` : log.endsWith('\n') ? log : log + eol;
      plan.changes.push({ path: data.configPath, before: data.source, after }, { path: data.logPath, before: log, after: base + logs.join(eol) + eol });
    }
  } catch (error) { reason = (error as Error).message; rows.splice(1, rows.length - 1, ['not_assessed', reason]); plan.changes = []; exitCode = 3; }
  const planHash = hash(JSON.stringify({ plan, request: r, config: data.source, log, page, folder }));
  return { plan, rows, planHash, exitCode, reason, qualityAssessed: false };
}
function expected(hashValue: string, expectedValue?: string) {
  if (!expectedValue || !/^[a-f0-9]{64}$/.test(expectedValue)) invalid('Preview with --dry-run, then apply with --expect-plan <planHash>');
  if (expectedValue !== hashValue) throw new StudioError('FILE_CONFLICT', 'Tune inputs changed since preview; review a new plan', 4);
}
export async function applyPrototypeTune(projectInput: string, folder: string, inputPath: string, dryRun: boolean, expectPlan?: string) {
  const project = await realpath(projectInput), content = await text(project, inputPath);
  if (content === null) invalid('Missing tune request');
  let input: unknown; try { input = JSON.parse(content); } catch { return invalid('Tune request must be valid JSON'); }
  const result = await planPrototypeTune(project, folder, input);
  if (result.plan.changes.some(change => change.path === inputPath)) invalid('Tune request cannot be an output file');
  if (!dryRun) { expected(result.planHash, expectPlan); if (!result.exitCode) await applyInstall(result.plan); }
  const { plan, ...data } = result;
  return { ...describePlan(plan), ...data, dryRun, ...(dryRun ? { preview: plan.changes } : { wrote: result.exitCode ? [] : plan.changes.map(change => change.path) }) };
}

export async function addPrototypeTune(projectInput: string, name: string, dryRun: boolean, expectPlan?: string) {
  const project = await realpath(projectInput), folder = prototypeName(name), target = `${folder}/tune.js`;
  if (!(await stat(await safePath(project, folder))).isDirectory()) invalid('The prototype must already exist');
  let present = false;
  try {
    const info = await stat(await safePath(project, target));
    if (!info.isFile()) throw new StudioError('FILE_CONFLICT', `Panel destination is not a regular file: ${target}`, 4);
    present = true;
  } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  const plan: InstallPlan = { project, version: metadata.version, changes: [] };
  let config: string | null = null;
  if (!present) {
    config = await text(project, `${folder}/config.js`);
    const template = await readFile(await resourcePath('.agents/skills/game-studio-prototype/references/templates/tune.js'), 'utf8');
    const question = /^\/\/ Question: (.*)$/m.exec(config ?? '')?.[1]?.replace(/[\r\n\u2028\u2029]/g, ' ') || '(not set)';
    const after = template.replace(/@QUESTION@|@DATE@/g, token => token === '@QUESTION@' ? question : day());
    plan.changes.push({ path: target, before: null, after });
  }
  const planHash = hash(JSON.stringify({ plan, config, present }));
  if (!dryRun) { expected(planHash, expectPlan); await applyInstall(plan); }
  return { ...describePlan(plan), rows: [[present ? 'kept' : 'added', target]], planHash, dryRun,
    wiring: 'Load tune.js after config.js and before game code; existing files and index.html are not modified.',
    qualityAssessed: false, ...(dryRun ? { preview: plan.changes } : { wrote: plan.changes.map(change => change.path) }) };
}
