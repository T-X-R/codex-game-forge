import { readFile, stat } from 'node:fs/promises';
import { canonicalRoot, hash, safePath } from './files.js';
import { StudioError } from './contract.js';
import { locateCheckpoint } from './checkpoint.js';
import { metadata } from './metadata.js';
import type { InstallPlan } from './install.js';

const active = 'production/session-state/active.md';
export async function readCheckpointText(root: string, path: string) {
  try {
    const file = await safePath(root, path), info = await stat(file);
    if (!info.isFile() || info.size > 4 * 1024 * 1024) throw new StudioError('ASSESSMENT_INCOMPLETE', `Expected a regular UTF-8 file of at most 4 MiB: ${path}`, 3);
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await readFile(file));
  } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
function narrativeInput(input: string) {
  if (Buffer.byteLength(input) > 4 * 1024 * 1024) throw new StudioError('ASSESSMENT_INCOMPLETE', 'Narrative input exceeds 4 MiB', 3);
  let lines = input.replaceAll('\r\n', '\n').split('\n');
  const trim = () => {
    let start = 0, end = lines.length;
    while (start < end && /^[\t ]*$/.test(lines[start]!)) start++;
    while (end > start && /^[\t ]*$/.test(lines[end - 1]!)) end--;
    lines = lines.slice(start, end);
  };
  trim();
  if (lines[0]?.trim() === '<!-- CHECKPOINT -->' && lines.at(-1)?.trim() === '<!-- /CHECKPOINT -->') { lines.shift(); lines.pop(); trim(); }
  if (!lines.length || lines.some(line => /^[\t ]*<!-- \/?(CHECKPOINT|STATUS) -->[\t ]*$/.test(line))) {
    throw new StudioError('INVALID_ARGUMENT', 'Supply nonempty narrative without nested or incomplete region markers');
  }
  return lines.join('\n') + '\n';
}

/** Explicit narrative writes use the same optimistic journal transaction as checkpoint saves. */
export async function planCheckpointHistory(root: string, action: 'append' | 'rotate', options: {
  input?: string; expectedHash?: string; eventId?: string;
}) {
  const { expectedHash } = options;
  if (!expectedHash || !/^(missing|[a-f0-9]{64})$/.test(expectedHash)) throw new StudioError('INVALID_ARGUMENT', 'Supply the exact sha256 from checkpoint show, or missing');
  const body = action === 'append' ? narrativeInput(options.input ?? '') : '';
  const operationHash = hash(JSON.stringify({ action, body, expectedHash }));
  const eventId = options.eventId ?? operationHash;
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(eventId)) throw new StudioError('INVALID_ARGUMENT', 'Event ID must be a bounded alphanumeric identifier with optional hyphens or underscores');
  const project = await canonicalRoot(root), plan: InstallPlan = { project, version: metadata.version, changes: [] };
  const result = { plan, action: 'unchanged' as 'unchanged' | 'created' | 'appended' | 'rotated', duplicate: false,
    eventId, archive: null as string | null, narrativeLines: 0, warnings: [] as string[] };
  const eventPath = `production/session-logs/events/${eventId}.json`, type = `checkpoint.${action === 'append' ? 'appended' : 'rotated'}`;
  const receipt = await readCheckpointText(project, eventPath);
  if (receipt !== null) {
    let prior;
    try { prior = JSON.parse(receipt); } catch { throw new StudioError('FILE_CONFLICT', `Malformed checkpoint event: ${eventPath}`, 4); }
    if (prior?.schemaVersion !== 1 || prior.type !== type || prior.operationHash !== operationHash) throw new StudioError('FILE_CONFLICT', `Event ID is already used by another operation: ${eventId}`, 4);
    result.duplicate = true; result.archive = prior.archive ?? null; return result;
  }
  const before = await readCheckpointText(project, active);
  if ((before === null ? 'missing' : hash(before)) !== expectedHash) throw new StudioError('FILE_CONFLICT', 'Checkpoint changed since it was read; inspect it before writing narrative', 4);
  const region = before === null ? null : locateCheckpoint(before), newline = before?.includes('\r\n') ? '\r\n' : '\n';
  let after: string;
  if (action === 'append') {
    const lines = (before ?? '').replaceAll('\r\n', '\n').split('\n');
    while (lines.length && /^[\t ]*$/.test(lines.at(-1)!)) lines.pop();
    const wanted = body.slice(0, -1).split('\n');
    if (before !== null && lines.slice(-wanted.length).join('\n') === wanted.join('\n')) return result;
    let base = before ?? '# Active Session State\n\n<!-- STATUS -->\nEpic:\nFeature:\nTask:\n<!-- /STATUS -->\n\n<!-- CHECKPOINT -->\n<!-- /CHECKPOINT -->\n\n## Notes\n';
    if (base && !base.endsWith('\n')) base += newline;
    if (base && !/^[\t ]*\r?$/.test(base.slice(0, -1).split('\n').at(-1)!)) base += newline;
    after = base + body.replaceAll('\n', newline);
    result.action = before === null ? 'created' : 'appended'; result.narrativeLines = wanted.length;
  } else {
    if (before === null) return result;
    if (!region) throw new StudioError('INVALID_CHECKPOINT', 'Rotation requires a complete CHECKPOINT region; migrate legacy state with checkpoint save first', 4);
    const split = region.end + (before[region.end] === '\n' ? 1 : 0);
    const narrative = before.slice(split);
    result.narrativeLines = narrative.split('\n').length - (narrative.endsWith('\n') ? 1 : 0);
    // The generated archive pointer is not new narrative, including on later days.
    const pointerOnly = /^\s*---\s*\n\s*## Notes\s*\n\s*_Narrative through \d{4}-\d{2}-\d{2} rotated to `production\/session-logs\/session-state-\d{4}-\d{2}-\d{2}\.md`\._\s*$/.test(narrative.replaceAll('\r\n', '\n'));
    if (result.narrativeLines <= 5 || pointerOnly) return result;
    const stamp = new Date().toISOString().slice(0, 10), archive = `production/session-logs/session-state-${stamp}.md`;
    const archived = await readCheckpointText(project, archive);
    const added = `${newline}---${newline}${newline}## Rotated from active.md on ${stamp} (${result.narrativeLines} lines)${newline}${newline}${narrative}`;
    plan.changes.push({ path: archive, before: archived, after: (archived ?? '') + added });
    after = before.slice(0, split) + `${newline}---${newline}${newline}## Notes${newline}${newline}_Narrative through ${stamp} rotated to \`${archive}\`._${newline}${newline}`;
    result.archive = archive; result.action = 'rotated';
  }
  plan.changes.push({ path: active, before, after });
  plan.changes.push({ path: eventPath, before: null, after: JSON.stringify({ schemaVersion: 1, type, eventId, operationHash,
    previousHash: expectedHash, checkpointHash: hash(after), archive: result.archive, recordedAt: new Date().toISOString() }, null, 2) + '\n' });
  for (const change of plan.changes) {
    if (change.after !== null && Buffer.byteLength(change.after) > 4 * 1024 * 1024) {
      throw new StudioError('ASSESSMENT_INCOMPLETE', `Result would exceed the 4 MiB recovery-file limit: ${change.path}`, 3);
    }
  }
  return result;
}
