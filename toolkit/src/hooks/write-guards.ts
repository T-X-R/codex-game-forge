import { readFile, stat } from 'node:fs/promises';
import { extname } from 'node:path';
import { isMap, isNode, isScalar } from 'yaml';
import { enums, localKeys, parseConfig, readSettings } from '../config.js';
import { resolveEngineRow, excludedCodeDirectories } from '../engine.js';
import { safePath } from '../files.js';
import { parseRegistryContent, registryPaths, type RegistryName } from '../registry-reader.js';
import { statusValid } from '../registry.js';
import { scaffoldTests } from '../test-scaffold.js';
import type { HookHandler } from './dispatch.js';
import type { HookInput } from './input.js';
import { reconstructPatch, type PatchObservation, type ProposedChange } from './proposed-patch.js';

export interface WriteObservation { code: string; path: string; message: string; line?: number; rule: string }
export interface WriteGuardReport {
  qualityAssessed: false; patch: PatchObservation; observations: WriteObservation[];
  scope: 'native-apply-patch'; advisory: true;
}
async function text(root: string, path: string) {
  const target = await safePath(root, path);
  try {
    const info = await stat(target);
    if (!info.isFile() || info.size > 1024 * 1024) throw new Error(`Expected text file of at most 1 MiB: ${path}`);
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await readFile(target));
  } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
const errorText = (error: unknown) => error instanceof Error ? error.message : 'Input unavailable';
const protectedReason = (path: string) => {
  if (/^production\/epics\/.+\/EPIC\.md$/.test(path)) return 'game-studio-create-epics updates an existing epic in place';
  if (path === 'project.godot') return 'game-studio-setup-engine preserves an existing Godot project';
  if (path.startsWith('tests/helpers/')) return 'game-studio-test-helpers preserves existing hand-written helpers';
  if (path === 'docs/tech-debt-register.md') return 'game-studio-tech-debt appends to the existing register';
  if (path.startsWith('docs/engine-reference/')) return 'game-studio-setup-engine preserves existing reference documents unless replacement was authorized';
  return null;
};
const codeExtensions = new Set('gd py cs cpp cc cxx h hpp js mjs ts tsx lua html htm md gdshader shader hlsl glsl sh'.split(' '));
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function leaves(raw: string, path: string) {
  const document = parseConfig(raw, path);
  const result = new Map<string, { value: unknown; line: number }>();
  function walk(node: unknown, prefix: string) {
    if (!isMap(node)) return;
    for (const pair of node.items) {
      if (!isScalar(pair.key)) continue;
      const key = prefix ? `${prefix}.${String(pair.key.value)}` : String(pair.key.value);
      if (isMap(pair.value)) walk(pair.value, key);
      else result.set(key, { value: isNode(pair.value) ? pair.value.toJSON() : pair.value ?? null, line: raw.slice(0, pair.key.range?.[0] ?? 0).split('\n').length });
    }
  }
  walk(document.contents, ''); return result;
}

/** Read-only observations. Domain findings intentionally never return permission decisions. */
export async function observeProposedWrites(project: string, input: HookInput): Promise<WriteGuardReport> {
  const patch = input.toolName === 'apply_patch' && typeof input.command === 'string'
    ? await reconstructPatch(project, input.cwd, input.command)
    : { changes: [], issues: ['No supported native apply_patch proposal; shell/external writes are outside this observer'], complete: false, qualityAssessed: false as const };
  const observations: WriteObservation[] = [];
  const report: WriteGuardReport = { qualityAssessed: false, patch, observations, scope: 'native-apply-patch', advisory: true };
  const add = (code: string, path: string, rule: string, message: string, line?: number) => observations.push({ code, path, rule, message, ...(line !== undefined ? { line } : {}) });
  for (const message of patch.issues) add('NOT_ASSESSED', '(patch)', 'reconstruction', message);
  for (const change of patch.changes) {
    if (['project.yaml', 'project.local.yaml'].includes(change.path)) {
      try {
        const old = change.before === null ? new Map() : leaves(change.before, change.path);
        const next = change.after === null ? new Map() : leaves(change.after, change.path);
        if (['engine.name', 'engine.code_root', 'engine.test_root'].some(key => JSON.stringify(old.get(key)?.value) !== JSON.stringify(next.get(key)?.value))) {
          add('NOT_ASSESSED', change.path, 'configuration-context', 'Engine settings change in this patch; boundary and scaffold observations use current on-disk settings. Review their proposed configuration jointly.');
        }
      } catch { /* Config parsing diagnostics are produced below. */ }
    }
    if (change.path === 'production/localization/freeze-status.md' && patch.changes.some(item => item.path.startsWith('assets/data/strings/'))) {
      add('NOT_ASSESSED', change.path, 'freeze-context', 'Freeze status and strings change together; freeze observations use current on-disk status. Review the proposed status and string changes jointly.');
    }
  }
  let rootsPromise: Promise<{ roots: string[]; engine: string | null }> | undefined;
  const roots = () => rootsPromise ??= (async () => {
    for (const path of ['project.yaml', 'project.local.yaml', 'docs/technical-preferences.md', 'production/review-mode.txt', 'production/stage.txt']) await text(project, path);
    // The settings resolver can consult this retained optional import when no current preference file exists.
    if (await text(project, 'docs/technical-preferences.md') === null) await text(project, '.claude/docs/technical-preferences.md');
    const effective = await readSettings(project, ['engine.name', 'engine.code_root', 'engine.test_root']);
    const row = await resolveEngineRow(project, effective.settings, { allowMissing: true }) as { code_root: { value: string | null; state: string; reason?: string } };
    if (row.code_root.state === 'invalid') throw new Error(row.code_root.reason ?? 'Invalid engine code root');
    const engine = effective.settings['engine.name']!.value;
    return { roots: row.code_root.value ? [row.code_root.value] : ['src', 'Assets', 'Source'], engine: typeof engine === 'string' ? engine : null };
  })();
  const scaffoldCache = new Map<string, string[]>();
  async function scaffoldPaths(engine: string) {
    if (!scaffoldCache.has(engine)) scaffoldCache.set(engine, (await scaffoldTests(project, engine, { list: true })).data.paths ?? []);
    return scaffoldCache.get(engine)!;
  }
  async function overwrite(change: ProposedChange) {
    if (change.before === null || change.operation === 'update') return;
    let why = protectedReason(change.path);
    if (!why && /^(tests\/|\.github\/|production\/qa\/|Assets\/Tests\/|Source\/)|^playwright\.config\.ts$/.test(change.path)) {
      try {
        const engine = (await roots()).engine;
        for (const name of engine ? [engine] : ['Godot', 'Unity', 'Unreal', 'Web']) {
          if ((await scaffoldPaths(name)).includes(change.path)) { why = 'game-studio-test-setup creates only missing test infrastructure'; break; }
        }
      } catch (error) { add('NOT_ASSESSED', change.path, 'overwrite', `Test-scaffold inventory unavailable: ${errorText(error)}`); }
    }
    if (why) add('OVERWRITE', change.path, 'overwrite', `${change.operation} removes/replaces an existing protected file: ${why}. Preserve existing content or resolve explicit replacement authorization.`);
  }
  function config(change: ProposedChange) {
    const { path, after, before } = change;
    if (path === 'production/review-mode.txt') {
      if (after === null) return;
      const lines = after.split(/\r?\n/), at = lines.findIndex(line => line.trim());
      add('REVIEW_MODE', path, 'config', `Writes explicit review mode ${at < 0 ? '(empty)' : lines[at]!.trim()}; it pins mode beyond rigor-derived selection.`, at < 0 ? undefined : at + 1); return;
    }
    if (!['project.yaml', 'project.local.yaml'].includes(path) || after === null) return;
    let previous = new Map<string, { value: unknown; line: number }>();
    if (before !== null) try { previous = leaves(before, path); } catch (error) { add('NOT_ASSESSED', path, 'config', `Current config cannot be compared: ${errorText(error)}`); }
    try {
      for (const [key, current] of leaves(after, path)) {
        const changed = !previous.has(key) || JSON.stringify(previous.get(key)!.value) !== JSON.stringify(current.value);
        const allowed = enums[key] ?? (key === 'testing.strict' ? ['true', 'false'] : undefined);
        if (allowed && changed && !((typeof current.value === 'string' || typeof current.value === 'boolean') && allowed.includes(String(current.value)))) {
          add('ENUM', path, 'config', `${key} is ${JSON.stringify(current.value)}; expected ${allowed.join('|')}.`, current.line);
        }
        if (path === 'project.local.yaml' && !localKeys.has(key) && key !== 'schema_version' && !key.startsWith('framework.') && !previous.has(key)) add('NOT_LOCAL', path, 'config', `${key} is not locally overridable; resolution ignores it.`, current.line);
        if (key === 'modes.review_mode' && changed) add('REVIEW_MODE', path, 'config', `Explicit review mode ${JSON.stringify(current.value)} overrides rigor-derived selection.`, current.line);
      }
    } catch (error) { add('CONFIG_INVALID', path, 'config', `Proposed configuration does not parse: ${errorText(error)}`); }
  }
  async function prototype(change: ProposedChange) {
    if (change.after === null) return;
    let codeRoots: string[];
    try { codeRoots = (await roots()).roots; } catch (error) { add('NOT_ASSESSED', change.path, 'prototype', errorText(error)); return; }
    const prototypeFile = change.path.startsWith('prototypes/');
    const productionFile = codeRoots.some(root => root === '.' ? !excludedCodeDirectories.includes(change.path.split('/')[0]!) : change.path.startsWith(`${root}/`));
    if (!prototypeFile && !productionFile) return;
    const lines = change.after.split(/\r?\n/);
    if (prototypeFile && codeExtensions.has(extname(change.path).slice(1).toLowerCase()) && !lines.slice(0, 5).some(line => /PROTOTYPE - NOT FOR PRODUCTION|VERTICAL SLICE - NOT FOR PRODUCTION/.test(line))) {
      const header = /^prototypes\/[^/]*-vertical-slice\//.test(change.path) ? 'VERTICAL SLICE - NOT FOR PRODUCTION' : 'PROTOTYPE - NOT FOR PRODUCTION';
      add('PROTOTYPE_HEADER', change.path, 'prototype', `First five lines lack ${header}.`);
    }
    // Keep the source's lexical boundary scan; it does not resolve imports or prove runtime behavior.
    const names = codeRoots.filter(root => root !== '.').map(escape).join('|');
    const pattern = prototypeFile ? names ? new RegExp(`(res://|\\.\\./)(\\.\\./)*(${names})/`) : null : /(res:\/\/|\.\.\/|["'(<])(\.\.\/)*prototypes\//;
    for (const [index, line] of lines.entries()) if (pattern?.test(line)) add('PROTOTYPE_IMPORT', change.path, 'prototype', `${prototypeFile ? 'into-production' : 'into-prototypes'}: ${line.replaceAll('\t', ' ')}`, index + 1);
    if (prototypeFile && codeRoots.includes('.')) add('NOT_ASSESSED', change.path, 'prototype', 'Code root is the project root; lexical production boundary needs explicit dependency review.');
  }
  async function freeze(change: ProposedChange) {
    if (!change.path.startsWith('assets/data/strings/')) return;
    const path = 'production/localization/freeze-status.md';
    try {
      const raw = await text(project, path);
      if (raw === null) return;
      const lines = raw.split(/\r?\n/);
      if (!lines.some(line => /^(?:\*\*Status\*\*|Status):[ \t]*ACTIVE(?:[ \t]|$)/i.test(line))) return;
      const called = lines.find(line => /^\*\*Called\*\*:/i.test(line))?.replace(/^\*\*Called\*\*:[ \t]*/i, '') ?? '-';
      add('FREEZE', change.path, 'freeze', `String freeze ACTIVE (${path}, called ${called}); record Post-Freeze Changes or resolve lifting the freeze.`);
    } catch (error) { add('NOT_ASSESSED', change.path, 'freeze', errorText(error)); }
  }
  function registry(change: ProposedChange) {
    const name = (Object.keys(registryPaths) as RegistryName[]).find(name => name !== 'architecture' && registryPaths[name] === change.path);
    if (!name) return;
    const old = parseRegistryContent(name, change.before, change.path), current = parseRegistryContent(name, change.after ?? '', change.path);
    // A removed registry has no entries; do not parse the empty deletion as a malformed YAML mapping.
    if (change.after === null) { current.state = 'read'; current.entries = []; current.diagnostics = []; }
    for (const item of current.diagnostics) add(item.code, change.path, 'registry', item.message, item.line);
    if (old.state === 'layout' || current.state === 'layout') add('NOT_ASSESSED', change.path, 'registry', 'Removals not assessed because current or proposed registry layout is unreadable.');
    else {
      const key = (entry: typeof old.entries[number]) => JSON.stringify([entry.section, entry.name]);
      const kept = new Set(current.entries.map(key)), seen = new Set<string>();
      for (const entry of old.entries) if (!kept.has(key(entry)) && !seen.has(key(entry))) { seen.add(key(entry)); add('REMOVED', change.path, 'registry', `${entry.name} in ${entry.section} is removed/renumbered; preserve append-only entries and change status instead.`, entry.line); }
    }
    for (const entry of current.entries) if ('status' in entry.fields && !statusValid(entry)) {
      const previous = old.entries.find(item => item.section === entry.section && item.name === entry.name);
      if (!previous || previous.fields.status !== entry.fields.status) add('STATUS', change.path, 'registry', `${entry.name} status ${JSON.stringify(entry.fields.status)} is outside the registry's allowed values.`, entry.fieldLines.status);
    }
  }
  for (const change of patch.changes) {
    await overwrite(change); config(change); await prototype(change); await freeze(change); registry(change);
    if (input.agentType || input.agentId) add('AGENT_SCOPE_NOT_ASSESSED', change.path, 'agent', `Agent ${input.agentType ?? input.agentId} proposed a ${change.operation}; this payload does not prove its delegated write scope. Check the coordinator's actual assignment; existing-file changes are not forbidden when authorized.`);
  }
  return report;
}

export const writeGuardHandler: HookHandler = {
  name: 'write-and-registry-observations', events: ['PreToolUse'],
  async run(input, project) {
    if (input.toolName !== 'apply_patch') return {};
    const result = await observeProposedWrites(project, input);
    if (!result.observations.length) return {};
    const maximum = 8;
    const messages = result.observations.slice(0, maximum).map(item => `- ${item.code} ${item.path}${item.line ? `:${item.line}` : ''}: ${item.message}`);
    if (result.observations.length > maximum) messages.push(`- ${result.observations.length - maximum} more observations; review the complete proposed change.`);
    return { warning: `Write/registry observations (advisory; no permission decision):\n${messages.join('\n')}` };
  },
};
