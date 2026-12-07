import { lstat, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { readSettings } from '../config.js';
import { StudioError } from '../contract.js';
import { canonicalRoot, hash, readText, safePath } from '../files.js';
import { applyInstall, type Change, type InstallPlan } from '../install.js';
import { metadata } from '../metadata.js';
import { runProcess } from '../process.js';
import type { HookInput } from './input.js';
import type { HookFeedback } from './output.js';
import type { HookHandler } from './dispatch.js';

const logs = 'production/session-logs';
const active = 'production/session-state/active.md';
const clean = (text: string) => text.replace(/[\x00-\x1f\x7f]/g, ' ').replaceAll('|', '\\|');
const reason = (error: unknown) => error instanceof Error ? error.message : String(error);
function identifier(value: string, label: string) {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0') || value.length > 4096) {
    throw new StudioError('INVALID_ARGUMENT', `${label} must be a nonempty bounded identity`);
  }
}
async function boundedRead(root: string, path: string, limit = 4 * 1024 * 1024) {
  const absolute = await safePath(root, path);
  try {
    const info = await lstat(absolute);
    if (!info.isFile() || info.size > limit) throw new StudioError('ASSESSMENT_INCOMPLETE', `Not a bounded regular file: ${path}`, 3);
  } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
  return readText(absolute);
}
function parsed(text: string, path: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(text);
    if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected object');
    return value as Record<string, unknown>;
  } catch { throw new StudioError('FILE_CONFLICT', `Malformed lifecycle record: ${path}`, 4); }
}
async function replace(root: string, path: string, after: string): Promise<Change> {
  return { path, before: await boundedRead(root, path), after };
}
async function append(root: string, path: string, text: string): Promise<Change> {
  const before = await boundedRead(root, path);
  return { path, before, after: (before ?? '') + text };
}

/** Contended/stale plans are recomputed; interrupted transactions remain explicitly recoverable. */
async function transact<T>(root: string, prepare: () => Promise<{ changes: Change[]; result: T }>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const { changes, result } = await prepare();
    const plan: InstallPlan = { project: root, version: metadata.version, changes };
    try { await applyInstall(plan); return result; }
    catch (error) {
      if (!(error instanceof StudioError) || !['INSTALL_LOCKED', 'FILE_CONFLICT'].includes(error.code) || attempt >= 7) throw error;
      // A live concurrent writer can finish; a journal requiring recovery is never auto-cleared.
      await new Promise(resolve => setTimeout(resolve, 25 * (attempt + 1)));
    }
  }
}
const contractPath = (sessionId: string, agentId: string) => `${logs}/agent-contracts/${hash(JSON.stringify([sessionId, agentId]))}.json`;
const sessionPrefix = (sessionId: string) => `lifecycle-${hash(sessionId).slice(0, 24)}-`;
async function sessionEvents(root: string, sessionId: string) {
  let names: string[];
  try { names = await readdir(await safePath(root, `${logs}/events`)); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []; throw error; }
  const selected = names.filter(name => name.startsWith(sessionPrefix(sessionId)) && name.endsWith('.json'));
  if (selected.length > 10000) throw new StudioError('ASSESSMENT_INCOMPLETE', 'Session event count exceeds the bounded audit scan', 3);
  return Promise.all(selected.map(async name => {
    const path = `${logs}/events/${name}`, text = await boundedRead(root, path, 128 * 1024);
    if (text === null) throw new StudioError('FILE_CONFLICT', `Lifecycle event disappeared: ${path}`, 4);
    const event = parsed(text, path);
    if (event.schemaVersion !== 1 || event.type !== 'hook.lifecycle' || event.sessionId !== sessionId) {
      throw new StudioError('FILE_CONFLICT', `Invalid lifecycle identity: ${path}`, 4);
    }
    return event;
  }));
}

/** An explicit coordinator contract; never infer expected output from a transcript or completion prose. */
export async function registerAgentArtifact(rootInput: string, input: { sessionId: string; agentId: string; path: string }) {
  identifier(input.sessionId, 'sessionId'); identifier(input.agentId, 'agentId');
  if (/[\[\]<>\{\}]/.test(input.path)) throw new StudioError('INVALID_ARGUMENT', 'Artifact contract must name a concrete path, not a placeholder');
  const root = await canonicalRoot(rootInput);
  await safePath(root, input.path);
  const path = contractPath(input.sessionId, input.agentId);
  return transact(root, async () => {
    const before = await boundedRead(root, path, 128 * 1024);
    const existing = before === null ? null : parsed(before, path);
    if (existing && (existing.schemaVersion !== 1 || existing.sessionId !== input.sessionId || existing.agentId !== input.agentId || existing.path !== input.path)) {
      throw new StudioError('FILE_CONFLICT', 'Agent output contract already exists with different identity or path', 4);
    }
    const late = (await sessionEvents(root, input.sessionId)).some(event => event.event === 'SubagentStop' && event.agentId === input.agentId);
    return { changes: before === null ? [{ path, before: null, after: JSON.stringify({ schemaVersion: 1,
      ...input, registeredAt: new Date().toISOString() }, null, 2) + '\n' }] : [],
      result: { path: input.path, contractPath: path, duplicate: before !== null, late,
        warning: late ? 'Agent already stopped; the earlier unassessed result is unchanged. Recheck the artifact explicitly.' : null } };
  });
}
async function artifact(root: string, input: HookInput): Promise<HookFeedback> {
  const path = contractPath(input.sessionId, input.agentId!);
  const text = await boundedRead(root, path, 128 * 1024);
  if (text === null) return { warning: `Artifact check NOT ASSESSED for ${clean(input.agentType!)} (${clean(input.agentId!)}): no explicit output contract registered; absence of a contract is not success.` };
  const value = parsed(text, path);
  if (value.schemaVersion !== 1 || value.sessionId !== input.sessionId || value.agentId !== input.agentId || typeof value.path !== 'string') {
    throw new StudioError('FILE_CONFLICT', `Invalid agent output contract: ${path}`, 4);
  }
  const absolute = await safePath(root, value.path);
  try {
    if (!(await lstat(absolute)).isFile()) return { warning: `Agent output missing as a regular file: ${value.path}. Treat the artifact phase as unfinished; no automatic continuation was requested.` };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return { warning: `Agent output missing: ${value.path}. Treat the artifact phase as unfinished; no automatic continuation was requested.` };
  }
  return { warning: `Agent output exists: ${value.path}. Presence observed only; content quality, task success and acceptance are NOT ASSESSED.` };
}

async function gitSummary(root: string) {
  const results = await Promise.all([
    runProcess('git', ['log', '--oneline', '--since=8 hours ago'], { cwd: root, timeoutMs: 1500 }),
    runProcess('git', ['status', '--porcelain=1'], { cwd: root, timeoutMs: 1500 }),
  ].map(call => call.catch(error => ({ exitCode: 1, stdout: '', stderr: reason(error), signal: null }))));
  const limited = (text: string) => text.length <= 32768 ? text.trim() : text.slice(0, 32768) + '\n[Git observation truncated; inspect the repository explicitly]';
  return { commits: results[0]!.exitCode === 0 ? limited(results[0]!.stdout) : null,
    modified: results[1]!.exitCode === 0 ? limited(results[1]!.stdout) : null,
    note: 'Recent Git activity is not proof of changes made by this session or task completion.' };
}
function spawnReport(sessionId: string, events: Record<string, unknown>[]) {
  const starts = new Map<string, string>();
  for (const event of events) if (event.event === 'SubagentStart' && typeof event.agentId === 'string' && typeof event.agentType === 'string') {
    const previous = starts.get(event.agentId);
    if (previous && previous !== event.agentType) throw new StudioError('FILE_CONFLICT', 'One agent identity has conflicting role observations', 4);
    starts.set(event.agentId, event.agentType);
  }
  const roles = new Map<string, number>();
  for (const role of starts.values()) roles.set(role, (roles.get(role) ?? 0) + 1);
  return `# Session Subagent Observations\n\nSession: ${clean(sessionId)}\n\nSubagent spawns observed: **${starts.size}**\n\n| Agent | Spawns |\n| --- | --- |\n` +
    [...roles].sort(([a], [b]) => a.localeCompare(b)).map(([role, count]) => `| ${clean(role)} | ${count} |`).join('\n') +
    '\n\nToken usage and monetary cost: NOT ASSESSED. A spawn count does not measure either.\n' +
    'Counts cover recorded starts in this session only; absent hooks cannot prove no other agents ran.\n' +
    'For fewer reviews, deliberately change rigor or review mode with game-studio-project-settings; this observation changes no setting.\n';
}

export const lifecycleHandler: HookHandler = {
  name: 'lifecycle-records', events: ['SubagentStart', 'SubagentStop', 'PreCompact', 'Stop'],
  async run(input, rootInput) {
    const root = await canonicalRoot(rootInput);
    identifier(input.sessionId, 'sessionId');
    if (input.turnId !== undefined) identifier(input.turnId, 'turnId');
    const feedback: HookFeedback = input.event === 'SubagentStop' ? await artifact(root, input) : {};
    const { settings } = await readSettings(root, ['features.session_state']);
    if (settings['features.session_state']?.value === 'off') return feedback;
    if (input.agentId !== undefined) identifier(input.agentId, 'agentId');
    if (input.agentType !== undefined) identifier(input.agentType, 'agentType');
    const state = ['Stop', 'PreCompact'].includes(input.event) ? await boundedRead(root, active) : null;
    const stateHash = state === null ? null : hash(state);
    const git = input.event === 'Stop' ? await gitSummary(root) : null;
    const identity = { event: input.event, sessionId: input.sessionId, agentId: input.agentId ?? null,
      turnId: input.turnId ?? null, trigger: input.trigger ?? null,
      // A checkpoint distinguishes compactions within a turn; no turn ID means dedup cannot be proven.
      checkpointHash: input.event === 'PreCompact' ? stateHash : null,
      fallback: input.turnId || input.event === 'SubagentStart' ? null : input.event === 'SubagentStop' ? hash(input.lastAssistantMessage ?? '') : input.event === 'PreCompact' ? randomUUID() : hash(JSON.stringify({ stateHash, git, message: input.lastAssistantMessage ?? null })) };
    const eventId = hash(JSON.stringify(identity)), path = `${logs}/events/${sessionPrefix(input.sessionId)}${eventId}.json`;
    const record = { schemaVersion: 1, type: 'hook.lifecycle', ...identity, eventId, agentType: input.agentType ?? null,
      recordedAt: new Date().toISOString(), stateHash, git,
      outcome: input.event === 'SubagentStop' ? 'not_assessed' : null,
      artifactObservation: feedback.warning ?? null,
      identityQuality: input.turnId || input.event === 'SubagentStart' ? 'host-identity' : 'delivery-or-content-only',
      stopHookActive: input.stopHookActive ?? null };
    const result = await transact(root, async () => {
      const before = await boundedRead(root, path, 128 * 1024);
      if (before !== null) {
        const previous = parsed(before, path);
        if (previous.schemaVersion !== 1 || previous.eventId !== eventId || previous.sessionId !== input.sessionId || previous.agentType !== record.agentType) {
          throw new StudioError('FILE_CONFLICT', `Conflicting lifecycle event identity: ${path}`, 4);
        }
        return { changes: [], result: { duplicate: true } };
      }
      const changes: Change[] = [{ path, before: null, after: JSON.stringify(record, null, 2) + '\n' }];
      if (input.event === 'SubagentStart' || input.event === 'SubagentStop') {
        const verb = input.event === 'SubagentStart' ? 'started' : 'stopped (outcome NOT ASSESSED)';
        changes.push(await append(root, `${logs}/agent-audit.log`, `${record.recordedAt} | ${clean(input.sessionId)} | ${clean(input.agentId!)} | Agent ${verb}: ${clean(input.agentType!)}\n`));
      }
      if (input.event === 'PreCompact') changes.push(await append(root, `${logs}/compaction-log.txt`,
        `${record.recordedAt} | ${clean(input.sessionId)} | ${clean(input.turnId ?? 'turn identity unavailable')} | ${input.trigger} compaction event received | checkpoint ${stateHash ?? 'absent'}\n`));
      if (input.event === 'Stop') {
        let addition = '';
        if (state !== null && stateHash) {
          const archivePath = `${logs}/state-archives/${stateHash}.md`;
          const archived = await boundedRead(root, archivePath);
          if (archived !== null && archived !== state) throw new StudioError('FILE_CONFLICT', `State archive hash mismatch: ${archivePath}`, 4);
          if (archived === null) {
            changes.push({ path: archivePath, before: null, after: state });
            addition += `## Archived Session State: ${record.recordedAt}\nSession: ${clean(input.sessionId)}\n\n${state}\n---\n\n`;
          }
        }
        if (git && (git.commits || git.modified)) {
          const summaryPath = `${logs}/summaries/${hash(JSON.stringify([input.sessionId, git]))}.json`;
          if (await boundedRead(root, summaryPath) === null) {
            changes.push({ path: summaryPath, before: null, after: JSON.stringify(git, null, 2) + '\n' });
            addition += `## Session End: ${record.recordedAt}\nSession: ${clean(input.sessionId)}\n${git.note}\n\n### Recent Commits\n${git.commits ?? 'NOT ASSESSED'}\n\n### Uncommitted Changes\n${git.modified ?? 'NOT ASSESSED'}\n---\n\n`;
          }
        }
        if (addition) changes.push(await append(root, `${logs}/session-log.md`, addition));
        changes.push(await replace(root, `${logs}/session-cost.md`, spawnReport(input.sessionId, await sessionEvents(root, input.sessionId))));
      }
      return { changes, result: { duplicate: false } };
    });
    const warnings = [feedback.warning];
    if (input.event === 'PreCompact' && !input.turnId) warnings.push('Compaction event identity is insufficient; deduplication NOT ASSESSED. The record describes a delivery, not a proven distinct compaction.');
    if (input.event === 'SubagentStop' && !input.turnId) warnings.push('Child turn identity unavailable; identical stop deliveries are deduplicated by agent and message content, not proof that a resumed child stopped only once.');
    if (input.event === 'Stop' && !input.turnId) warnings.push('Stop turn identity unavailable; content deduplication is not proof of a distinct or repeated host event.');
    if (result.duplicate && input.event === 'SubagentStop') warnings.push('Duplicate stop event; original audit record is unchanged. Current artifact observation does not revise its outcome.');
    return { warning: warnings.filter(Boolean).join('\n') || undefined };
  },
};
