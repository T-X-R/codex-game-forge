import { lstat, readdir } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { readSettings, readConfig, type Setting } from '../config.js';
import { showCheckpoint } from '../checkpoint.js';
import { readBugStats } from '../bug-stats.js';
import { readCodeMarkers } from '../code-markers.js';
import { excludedCodeDirectories } from '../engine.js';
import { readText, safePath } from '../files.js';
import { runProcess } from '../process.js';
import type { HookHandler } from './dispatch.js';

const sourceExtensions = new Set(['.gd', '.cs', '.cpp', '.c', '.h', '.hpp', '.rs', '.py', '.js', '.ts', '.lua']);
const omitted = new Set(['.git', '.godot', 'node_modules', 'Library', 'Temp', 'obj', 'bin', 'Binaries', 'Intermediate']);
const message = (error: unknown) => error instanceof Error ? error.message : String(error);

/** Bounded startup observations. Exhausting a scan is explicit, never a zero count. */
async function files(root: string, path: string, limit = 2000, recursive = true) {
  const found: string[] = [], warnings: string[] = [];
  let complete = true, visited = 0;
  const visit = async (relative: string): Promise<void> => {
    if (++visited > limit) { complete = false; return; }
    const absolute = relative ? await safePath(root, relative) : root;
    let entries;
    try { entries = await readdir(absolute, { withFileTypes: true }); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') { complete = false; warnings.push(`${relative}: ${message(error)}`); }
      return;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (found.length >= limit) { complete = false; break; }
      if (entry.isSymbolicLink()) { complete = false; warnings.push(`Not following symbolic link: ${relative}/${entry.name}`); continue; }
      const next = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isFile()) found.push(next);
      else if (recursive && entry.isDirectory() && !omitted.has(entry.name) &&
        (relative || !excludedCodeDirectories.includes(entry.name))) await visit(next);
    }
  };
  await visit(path === '.' ? '' : path);
  return { files: found, complete, warnings };
}
async function present(root: string, path: string, directory = false) {
  try { const info = await lstat(await safePath(root, path)); return directory ? info.isDirectory() : info.isFile(); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
}
async function latest(root: string, directory: string, pattern: RegExp) {
  const scan = await files(root, directory, 500, false);
  const candidates = await Promise.all(scan.files.filter(path => pattern.test(basename(path))).map(async path => ({ path,
    time: (await lstat(await safePath(root, path))).mtimeMs })));
  return candidates.sort((a, b) => b.time - a.time || a.path.localeCompare(b.path))[0]?.path;
}

async function gaps(root: string, settings: Record<string, Setting>, code: Awaited<ReturnType<typeof files>> | null, codeRoot: string | null) {
  const lines: string[] = [];
  const workflow = settings['modes.workflow']?.value;
  const concept = await present(root, 'design/gdd/game-concept.md') || await present(root, 'design/game-brief.md');
  const legacy: string[] = [];
  if (!await present(root, 'project.yaml')) {
    for (const path of ['production/stage.txt', 'production/review-mode.txt']) if (await present(root, path)) legacy.push(path);
    // Detection checks only keys the converter migrates; template Required Tests prose is not legacy configuration.
    for (const path of ['docs/technical-preferences.md', '.claude/docs/technical-preferences.md']) {
      const text = await readText(await safePath(root, path));
      if (text && /^\s*-\s+\*\*(Engine|Language|Rendering|Physics|Target Platforms|Primary Input|Gamepad Support|Touch Support|Classes|Variables|Constants|Signals(?:\/Events)?|Files|Scenes(?:\/Prefabs)?|Target Framerate|Frame Budget|Draw Calls|Memory Ceiling|Framework|Minimum Coverage|Additional Specialists|Language\/Code Specialist|Shader Specialist|UI Specialist)\*\*:\s*[^\s\[]/m.test(text)) legacy.push(path);
    }
  }
  if (legacy.length) lines.push(`Legacy configuration without project.yaml: ${legacy.join(', ')}. Use $game-studio-adopt and config migrate --dry-run; no migration ran.`);
  const source = code?.files.filter(path => sourceExtensions.has(extname(path))) ?? [];
  let anySource = source.length > 0;
  let discoveryComplete = code?.complete ?? true;
  if (!codeRoot) for (const directory of ['src', 'Assets', 'Source']) {
    const scan = await files(root, directory, 1000);
    anySource ||= scan.files.some(path => sourceExtensions.has(extname(path)));
    discoveryComplete &&= scan.complete;
  }
  const configuredRoot = settings['engine.code_root']?.value !== null && settings['engine.code_root']?.value !== undefined;
  if (settings['modes.workflow'] && !settings['engine.name']?.value && !configuredRoot && !concept && !anySource && !legacy.length && discoveryComplete) {
    return ['NEW PROJECT: no configured engine, design record or source observed. Use $game-studio-start.', 'For a comprehensive analysis use $game-studio-project-stage-detect.'];
  }
  if (!discoveryComplete) lines.push('NOT ASSESSED: source discovery is incomplete; absence and Fresh status cannot be established.');
  const docs = workflow !== 'minimal' && workflow !== undefined;
  if (workflow === undefined) lines.push('NOT ASSESSED: documentation policy could not be resolved; no Fresh or clean-gap verdict.');
  if (docs && (!code || !code.complete)) lines.push('NOT ASSESSED: code-dependent design/architecture gap checks could not complete; resolve the code root or scan limitation.');
  if (docs && code?.complete && source.length > 50) {
    const design = await files(root, 'design/gdd');
    if (!design.complete) lines.push('NOT ASSESSED: design document count is incomplete.');
    else {
      const top = design.files.filter(path => path.endsWith('.md') && path.split('/').length === 3).length;
      const nested = design.files.filter(path => path.endsWith('.md') && path.split('/').length > 3).length;
      if (top < 5) lines.push(`GAP: substantial codebase (${source.length} source files) but sparse design docs (${top} top-level files; ${nested} archived/nested not counted). Use $game-studio-reverse-document design ${codeRoot}/<system>.`);
    }
  }
  // Prototype documentation matters at every workflow tier.
  if (await present(root, 'prototypes', true)) {
    const prototypes = await readdir(await safePath(root, 'prototypes'), { withFileTypes: true });
    if (prototypes.length > 100) lines.push('NOT ASSESSED: prototype directory scan is bounded to 100 entries.');
    for (const entry of prototypes.slice(0, 100)) {
      if (!entry.isDirectory()) continue;
      const path = `prototypes/${entry.name}`;
      if (!await present(root, `${path}/README.md`) && !await present(root, `${path}/CONCEPT.md`) && !await present(root, `${path}/brief.md`)) {
        lines.push(`GAP: undocumented prototype ${path}; no README, CONCEPT or brief. Use $game-studio-reverse-document concept ${path}.`);
      }
    }
  }
  if (docs && codeRoot) {
    const base = codeRoot === '.' ? '' : `${codeRoot}/`;
    if (await present(root, `${base}core`, true) || await present(root, `${base}engine`, true)) {
      const architecture = await files(root, 'docs/architecture');
      const count = architecture.files.filter(path => path.endsWith('.md')).length;
      if (!architecture.complete) lines.push('NOT ASSESSED: architecture document count is incomplete.');
      else if (count < 3) lines.push(`GAP: core systems have ${count} architecture Markdown documents (presence only). Use $game-studio-architecture-decision or reverse-document architecture.`);
    }
    if (await present(root, `${base}gameplay`, true)) {
      const systems = await readdir(await safePath(root, `${base}gameplay`), { withFileTypes: true });
      if (systems.length > 100) lines.push('NOT ASSESSED: gameplay subsystem scan is bounded to 100 entries.');
      for (const entry of systems.slice(0, 100)) {
        if (!entry.isDirectory()) continue;
        const path = `${base}gameplay/${entry.name}`, scan = await files(root, path);
        if (!scan.complete) { lines.push(`NOT ASSESSED: gameplay system scan incomplete: ${path}`); continue; }
        if (scan.files.length >= 5 && !await present(root, `design/gdd/${entry.name}-system.md`) && !await present(root, `design/gdd/${entry.name}.md`)) {
          lines.push(`GAP: gameplay system ${path} (${scan.files.length} files) has no design doc; expected design/gdd/${entry.name}[-system].md. Use $game-studio-reverse-document design ${path}.`);
        }
      }
    }
    if (code?.complete && source.length > 100 && !await present(root, 'production/sprints', true) && !await present(root, 'production/milestones', true)) {
      lines.push(`GAP: ${source.length} source files but no production planning found. Use $game-studio-sprint-plan.`);
    }
    const stage = settings['project.stage']?.value;
    if (code?.complete && source.length > 0 && (stage === 'Concept' || stage === 'Pre-Production')) {
      const stories = await files(root, 'production/epics');
      const count = stories.files.filter(path => /^story-.*\.md$/.test(basename(path))).length;
      if (count) lines.push(`GAP: project.stage says ${stage}, but ${count}${stories.complete ? '' : '+'} stories and ${source.length} source files exist. Use $game-studio-gate-check for a separate authorized assessment; this hook never changes the stage.`);
    }
  }
  lines.push('For a comprehensive analysis use $game-studio-project-stage-detect.');
  return lines;
}

export const startupHandler: HookHandler = {
  name: 'startup-context', events: ['SessionStart'],
  async run(_input, root) {
    const lines = ['=== Codex Game Studio — Session Context ===',
      'For large design, architecture or recovery documents, use the bundled studio/docs/explicit-read-guidance.md via resource path; this is scoped reading guidance, not automatic interception.'];
    const observe = async (label: string, action: () => Promise<void>) => {
      try { await action(); } catch (error) { lines.push(`NOT ASSESSED — ${label}: ${message(error)}`); }
    };
    let settings: Record<string, Setting> = {};
    await observe('configuration', async () => {
      const read = await readSettings(root); settings = read.settings;
      lines.push(`Review mode: ${settings['modes.review_mode']?.value} (${settings['modes.review_mode']?.source})`);
      if (read.warnings.length) lines.push(`Configuration warnings: ${read.warnings.join('; ').slice(0, 1200)}${read.warnings.join('; ').length > 1200 ? ' [truncated; inspect config get]' : ''}`);
      if (await present(root, 'project.local.yaml') && !await present(root, 'project.yaml')) lines.push('Configuration warning: project.local.yaml requires a project.yaml base.');
      const raw = await readConfig(await safePath(root, 'project.yaml'));
      const stage = raw.project && typeof raw.project === 'object' && !Array.isArray(raw.project) ? raw.project.stage : null;
      const mirror = (await readText(await safePath(root, 'production/stage.txt')))?.split(/\r?\n/)[0]?.trim();
      if (stage && mirror && stage !== mirror) lines.push(`Stage sources disagree: project.yaml=${stage} (authoritative), production/stage.txt=${mirror}; no reconciliation performed.`);
      if (settings['engine.name']?.value) {
        const path = `docs/engine-reference/${String(settings['engine.name'].value).toLowerCase()}/VERSION.md`;
        lines.push(await present(root, path) ? `Engine reference: ${path}; verify against the configured version.` : `NOT ASSESSED — engine reference missing: ${path}. Use $game-studio-setup-engine.`);
      }
    });
    // Recover before potentially larger scans; a truncated later observation must not hide the checkpoint.
    if (settings['features.session_state']?.value !== 'off') await observe('checkpoint', async () => {
      const path = await safePath(root, 'production/session-state/active.md');
      if (await present(root, 'production/session-state/active.md') && (await lstat(path)).size > 4 * 1024 * 1024) throw new Error('Recovery file exceeds the bounded 4 MiB read; inspect it explicitly.');
      const state = await showCheckpoint(root);
      if (state.state !== 'absent') {
        lines.push(`Recovery: ${state.path} (${state.state}).`, ...state.warnings.filter(warning => !warning.startsWith('Checkpoint records branch ')));
        if (state.preview) lines.push(state.preview, ...(state.truncated ? ['Checkpoint preview truncated; read the full record.'] : []));
        const text = await readText(await safePath(root, state.path));
        const checkpoint = text?.match(/^[\t ]*<!-- CHECKPOINT -->[\t ]*\r?\n([\s\S]*?)^[\t ]*<!-- \/CHECKPOINT -->/m)?.[1];
        const recordedBranch = checkpoint?.match(/^\*\*Branch(?::\*\*|\*\*:)[\t ]*(?:`([^`]+)`|(\S+))/m);
        const branch = recordedBranch?.[1] ?? recordedBranch?.[2];
        if (branch && !branch.startsWith('[') && state.git.state === 'observed' && state.git.branch && branch !== state.git.branch) lines.push(`Checkpoint branch ${branch} differs from current branch ${state.git.branch}; verify applicability before continuing.`);
        if (state.state === 'legacy' && text) lines.push(`Legacy notes preview (not a validated checkpoint):\n${text.split(/\r?\n/).slice(0, 20).join('\n').slice(0, 3000)}`, 'Use checkpoint show/save to introduce a bounded recovery region while preserving narrative.');
        if ((text?.split('\n').length ?? 0) > 200) lines.push('Recovery record exceeds 200 lines; use checkpoint show, then checkpoint rotate --expect-hash <observed-hash> --dry-run to preview explicit narrative archival. No rotation ran.');
      }
    });
    await observe('Git', async () => {
      const [branch, commits] = await Promise.all([
        runProcess('git', ['symbolic-ref', '--short', 'HEAD'], { cwd: root, timeoutMs: 1500 }),
        runProcess('git', ['log', '--oneline', '-5'], { cwd: root, timeoutMs: 1500 }),
      ]);
      lines.push(branch.exitCode === 0 ? `Branch: ${branch.stdout.trim()}` : 'Branch: NOT ASSESSED (unavailable or detached).');
      lines.push(commits.exitCode === 0 ? `Recent commits (not acceptance evidence):\n${commits.stdout.trim()}` : 'Recent commits: NOT ASSESSED (no readable Git history).');
    });
    await observe('production context', async () => {
      const sprint = await latest(root, 'production/sprints', /^sprint-.*\.md$/);
      const milestone = await latest(root, 'production/milestones', /\.md$/);
      if (sprint) lines.push(`Active sprint candidate (latest mtime): ${sprint}`);
      if (milestone) lines.push(`Active milestone candidate (latest mtime): ${milestone}`);
      const candidates: string[] = []; let bugBytes = 0, complete = true;
      for (const directory of ['tests/playtest', 'production']) {
        if (!await present(root, directory, true)) { lines.push(`Bug scan missing path: ${directory}; no complete zero-bug claim.`); continue; }
        const scan = await files(root, directory); complete &&= scan.complete;
        for (const path of scan.files.filter(path => /^bug-[0-9].*\.md$/i.test(basename(path)))) {
          const size = (await lstat(await safePath(root, path))).size;
          if (size > 512 * 1024 || bugBytes + size > 2 * 1024 * 1024) { complete = false; continue; }
          bugBytes += size; candidates.push(path);
        }
      }
      if (candidates.length) {
        const bugs = await readBugStats(root, candidates);
        if (bugs.counts.open) lines.push(`Open bugs: ${bugs.counts.open}${complete ? '' : ' (partial observation)'}`);
      }
      if (!complete) lines.push('NOT ASSESSED: bug scan exceeds the bounded file/byte scope; counts are partial.');
    });
    let code: Awaited<ReturnType<typeof files>> | null = null, codeRoot: string | null = null;
    await observe('code health', async () => {
      const read = await readSettings(root, ['engine_row']);
      const row = read.settings.engine_row!.value as { code_root: { value: string | null; state: string; reason?: string } };
      if (!['available', 'missing'].includes(row.code_root.state) || !row.code_root.value) {
        lines.push(`Code root: NOT ASSESSED (${row.code_root.reason ?? row.code_root.state}).`); return;
      }
      codeRoot = row.code_root.value; code = await files(root, codeRoot);
      const candidates = code.files.filter(path => sourceExtensions.has(extname(path)));
      const safeFiles: string[] = []; let bytes = 0, markerComplete = true;
      for (const path of candidates) {
        const size = (await lstat(await safePath(root, path))).size;
        if (size > 512 * 1024 || bytes + size > 2 * 1024 * 1024) { markerComplete = false; continue; }
        bytes += size; safeFiles.push(path);
      }
      if (safeFiles.length) {
        const markers = await readCodeMarkers(root, { paths: safeFiles });
        lines.push(`Code health: ${markers.counts.todo} TODOs, ${markers.counts.fixme} FIXMEs in ${codeRoot} (marker observations, ${safeFiles.length} source files).`);
      }
      if (!code.complete || !markerComplete) lines.push('NOT ASSESSED: code scan was bounded or skipped oversized files; counts are partial.');
      lines.push(...code.warnings);
    });
    await observe('documentation gaps', async () => { lines.push(...await gaps(root, settings, code, codeRoot)); });
    if (!process.env.CI && settings['updates.check']?.value !== false && settings['updates.check']?.value !== 'false') {
      lines.push('Release freshness: NOT ASSESSED; no network update check ran. Use version and explicit upgrade with a selected archive/version.');
    }
    return { context: lines.join('\n') };
  },
};
