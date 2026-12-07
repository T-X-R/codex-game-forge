import { readFile, realpath, stat } from 'node:fs/promises';
import { observeWrittenAsset } from '../asset-scan.js';
import { validateSkill, runtimeIssues } from '../content-check.js';
import { commandIssues } from '../content-commands.js';
import { safePath } from '../files.js';
import { patchRelativePath, patchTargets } from './proposed-patch.js';
import type { HookInput } from './input.js';
import type { HookHandler } from './dispatch.js';

interface Observation { code: string; path: string; message: string }
export interface PostOperationReport {
  qualityAssessed: false; operation: 'confirmed' | 'not_assessed';
  changedPaths: { path: string; state: 'written' | 'deleted' }[];
  observations: Observation[]; skillTestsExecuted: false;
}

/** Confirms native patch results, then checks only its affected local files. Never executes tests or repairs files. */
export async function observePostOperation(projectInput: string, input: HookInput): Promise<PostOperationReport> {
  const result: PostOperationReport = { qualityAssessed: false, operation: 'not_assessed', changedPaths: [], observations: [], skillTestsExecuted: false };
  const add = (code: string, path: string, message: string) => result.observations.push({ code, path, message });
  if (input.event !== 'PostToolUse' || input.toolName !== 'apply_patch') {
    add('NOT_ASSESSED', '(operation)', 'Only native apply_patch post-operation payloads are supported; shell/external write coverage is not inferred.'); return result;
  }
  const project = await realpath(projectInput), cwd = await realpath(input.cwd);
  const relativePath = (raw: string) => patchRelativePath(project, cwd, raw, projectInput);
  try {
    if (cwd !== project) relativePath(cwd);
    // 0.170.0 ApplyPatchToolOutput emits the native summary as a JSON string, not a success object.
    if (typeof input.toolResponse !== 'string' || typeof input.command !== 'string') throw new Error('Unknown native patch result or missing command');
    const lines = input.toolResponse.replace(/\r\n/g, '\n').trimEnd().split('\n');
    if (lines.shift() !== 'Success. Updated the following files:' || !lines.length) throw new Error('Patch success was not confirmed; partial writes may require explicit inspection');
    const reported = lines.map(line => {
      const match = /^([AMD]) (.+)$/.exec(line);
      if (!match) throw new Error('Unknown or truncated patch success summary');
      return `${match[1]} ${relativePath(match[2]!)}`;
    });
    const targets = patchTargets(input.command).map(target => ({ ...target, path: relativePath(target.path), ...(target.removedPath ? { removedPath: relativePath(target.removedPath) } : {}) }));
    const expected = targets.map(target => `${target.kind} ${target.path}`);
    if (JSON.stringify(reported.sort()) !== JSON.stringify(expected.sort())) throw new Error('Reported paths do not match the complete proposed patch scope');
    const final = new Map<string, 'written' | 'deleted'>();
    for (const target of targets) {
      final.set(target.path, target.kind === 'D' ? 'deleted' : 'written');
      if (target.removedPath) final.set(target.removedPath, 'deleted');
    }
    for (const path of final.keys()) await safePath(project, path);
    result.changedPaths = [...final].map(([path, state]) => ({ path, state }));
    result.operation = 'confirmed';
  } catch (error) { add('NOT_ASSESSED', '(operation)', (error as Error).message); return result; }
  const skills = new Set<string>();
  for (const change of result.changedPaths) {
    const match = /^\.agents\/skills\/([^/]+)(?:\/|$)/.exec(change.path);
    if (match) skills.add(match[1]!);
    if (change.state === 'deleted') continue;
    const asset = await observeWrittenAsset(project, change.path);
    result.observations.push(...asset.observations);
    if (match && change.path.endsWith('.md') && !change.path.endsWith('/SKILL.md')) {
      try {
        const file = await safePath(project, change.path), info = await stat(file);
        if (!info.isFile() || info.size > 1024 * 1024) throw new Error('Expected a Markdown file of at most 1 MiB');
        const raw = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(file));
        result.observations.push(...[...runtimeIssues(raw), ...commandIssues(raw)].map(issue => ({ ...issue, path: change.path })));
      } catch (error) { add('NOT_ASSESSED', change.path, (error as Error).message); }
    }
  }
  for (const name of skills) {
    const path = `.agents/skills/${name}/SKILL.md`;
    const canonical = /^game-studio(?:-[a-z0-9]+)*$/.test(name);
    try {
      if (!canonical) throw new Error('Toolkit metadata profile does not assess this third-party Skill');
      const file = await safePath(project, path), info = await stat(file);
      if (!info.isFile() || info.size > 1024 * 1024) throw new Error('Expected a Skill entrypoint of at most 1 MiB');
      const raw = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(file));
      const metadata = validateSkill(raw, name);
      result.observations.push(...[...metadata.issues, ...commandIssues(metadata.body)].map(issue => ({ ...issue, path })));
    } catch (error) { add('NOT_ASSESSED', path, `Changed Skill entrypoint unavailable: ${(error as Error).message}`); }
    add('SKILL_CHANGED', path, `Skill modified: ${name}. ${canonical ? `Use the game-studio-skill-test Skill with static ${name} for its complete structural review.` : 'Run the structural validation appropriate to this local Skill.'} Only targeted metadata/runtime/command checks ran here; referenced files and behavioral cases were not tested.`);
  }
  return result;
}

export const postOperationHandler: HookHandler = {
  name: 'post-operation-observations', events: ['PostToolUse'],
  async run(input, project) {
    if (input.toolName !== 'apply_patch') return {};
    const result = await observePostOperation(project, input);
    if (!result.observations.length) return {};
    const ordered = [...result.observations].sort((a, b) => Number(b.code === 'FORMAT') - Number(a.code === 'FORMAT'));
    const lines = ordered.slice(0, 8).map(item => `- ${item.code} ${item.path}: ${item.message}`);
    if (result.observations.length > 8) lines.push(`- ${result.observations.length - 8} further observations; inspect the complete changed scope.`);
    const message = `Post-write observations (the tool already ran; no permission decision):\n${lines.join('\n')}`;
    // Actionable JSON errors reach the model as additionalContext as well as the user-facing warning.
    return { context: message, warning: message };
  },
};
