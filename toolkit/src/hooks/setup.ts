import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { StudioError } from '../contract.js';
import { canonicalRoot, hash, readText, safePath } from '../files.js';
import { loadManifest, planInstall } from '../install.js';
import { metadata } from '../metadata.js';
import { resourcePath } from '../resources.js';
import { inspectRuntime } from '../runtime.js';
import { hookEvents, type HookEventName } from './input.js';

const configPath = '.codex/hooks.json';
const launcherPath = '.game-studio/hook.cjs';
const marker = 'Codex Game Studio: ';
const quote = (text: string) => `'${text.replaceAll("'", "'\\''")}'`;
const psQuote = (text: string) => `'${text.replaceAll("'", "''")}'`;
function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function configuration(text: string | null) {
  let value: unknown;
  try { value = text === null ? { hooks: {} } : JSON.parse(text); }
  catch { throw new StudioError('INVALID_HOOK_CONFIG', 'Existing .codex/hooks.json is not valid JSON; it was not changed', 4); }
  if (!object(value) || !object(value.hooks)) throw new StudioError('INVALID_HOOK_CONFIG', 'Expected a hooks object in .codex/hooks.json', 4);
  for (const [event, groups] of Object.entries(value.hooks)) {
    if (!Array.isArray(groups) || groups.some(group => !object(group) || !Array.isArray(group.hooks))) {
      throw new StudioError('INVALID_HOOK_CONFIG', `Invalid matcher groups for ${event}`, 4);
    }
  }
  return value as Record<string, unknown> & { hooks: Record<string, Record<string, unknown>[]> };
}

/** Commands use the selected absolute Node executable; no global toolkit or implicit restore. */
export function hookCommand(node: string, launcher: string, event: HookEventName, platform = process.platform) {
  if (platform === 'win32') {
    // Encoded PowerShell avoids outer-shell expansion of paths containing quotes, %, $ or &.
    const script = `& ${psQuote(node)} ${psQuote(launcher)} ${psQuote(event)}; exit $LASTEXITCODE`;
    return `powershell.exe -NoProfile -NonInteractive -EncodedCommand ${Buffer.from(script, 'utf16le').toString('base64')}`;
  }
  return [node, launcher, event].map(quote).join(' ');
}

function groups(root: string) {
  return Object.fromEntries(hookEvents.map(event => [event, [{
    ...(event === 'PreToolUse' || event === 'PostToolUse' ? { matcher: '^(Bash|apply_patch)$' } : {}),
    hooks: [{ type: 'command', command: hookCommand(process.execPath, join(root, launcherPath), event),
      timeout: 45, statusMessage: `${marker}${event}` }],
  }]]));
}

export async function planHooksSetup(project: string, remove = false) {
  const root = await canonicalRoot(project);
  const { manifest } = await loadManifest(root);
  if (remove) {
    const retire = [configPath, launcherPath].filter(path => Object.hasOwn(manifest.files, path));
    return planInstall(root, {}, manifest.version || metadata.version, {}, retire);
  }
  const runtime = await inspectRuntime(root);
  if (runtime.state !== 'ready') throw new StudioError('RUNTIME_UNAVAILABLE', 'Restore the pinned project runtime before configuring hooks', 3);
  if (runtime.expectedVersion !== metadata.version) throw new StudioError('UNSUPPORTED_MIGRATION', 'Configure hooks with the matching pinned toolkit version', 4);
  const before = await readText(await safePath(root, configPath));
  const document = configuration(before);
  const owned = manifest.files[configPath];
  if (owned && (before === null || hash(before) !== owned.hash)) {
    throw new StudioError('FILE_CONFLICT', 'Managed hooks configuration changed; preserve and reconcile it before setup or removal', 4);
  }
  // Only our recorded unchanged document authorizes replacement of our previous groups.
  for (const [event, added] of Object.entries(groups(root))) {
    const current = document.hooks[event] ?? [];
    const ours = (group: Record<string, unknown>) => Array.isArray(group.hooks) && group.hooks.some(
      handler => object(handler) && typeof handler.statusMessage === 'string' && handler.statusMessage.startsWith(marker));
    if (!owned && current.some(ours)) throw new StudioError('FILE_CONFLICT', 'Unowned Game Studio hook entries already exist; setup will not claim or duplicate them', 4);
    document.hooks[event] = [...(owned ? current.filter(group => !ours(group)) : current), ...added];
  }
  return planInstall(root, {
    [configPath]: `${JSON.stringify(document, null, 2)}\n`,
    [launcherPath]: await readFile(await resourcePath('studio/codex/hook.cjs.template'), 'utf8'),
  }, metadata.version, before === null ? {} : { [configPath]: before });
}

export async function inspectHooks(project: string) {
  const root = await canonicalRoot(project);
  const text = await readText(await safePath(root, configPath));
  const launcher = await readText(await safePath(root, launcherPath));
  const result = { configuration: text === null ? 'absent' : 'parseable', launcher: launcher === null ? 'absent' : 'present',
    events: [] as string[], trust: 'unknown', execution: 'not_assessed', warnings: [] as string[] };
  if (text !== null) {
    try {
      const document = configuration(text);
      result.events = Object.entries(document.hooks).filter(([, entries]) => entries.some(group =>
        (group.hooks as unknown[]).some(handler => object(handler) && typeof handler.statusMessage === 'string' && handler.statusMessage.startsWith(marker))))
        .map(([event]) => event);
    } catch (error) { result.configuration = 'invalid'; result.warnings.push((error as Error).message); }
  }
  const { manifest } = await loadManifest(root);
  for (const [path, content] of [[configPath, text], [launcherPath, launcher]] as const) {
    const owned = manifest.files[path];
    if (owned && (content === null || hash(content) !== owned.hash)) result.warnings.push(`Managed Hook file differs: ${path}`);
  }
  if (result.events.length && launcher === null) result.warnings.push('Hook entries exist but the pinned launcher is missing');
  result.warnings.push('Review trust in Codex /hooks; configuration and local event records do not prove native host execution.');
  return result;
}
