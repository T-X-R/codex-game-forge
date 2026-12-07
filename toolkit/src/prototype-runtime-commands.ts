import type { Command, Input, Option } from './commands.js';
import { success, StudioError } from './contract.js';
import { resolveProject } from './project.js';
import { describePlan } from './install.js';
import { inspectPrototypeSelfCheck, runPrototypeSelfCheck, recordPrototypeSelfCheck } from './prototype-self-check.js';
import { replayGrowth, acceptGrowth } from './grow-replay.js';
import { vendorThree } from './vendor-three.js';

const project: Option = { type: 'string', description: 'Game workspace' };
const dryRun: Option = { type: 'boolean', description: 'Preview without writing or running processes' };
const browser: Option = { type: 'string', description: 'Installed Chromium-family executable' };
const output: Option = { type: 'string', description: 'Required fresh project-relative evidence directory' };
const root = (input: Input) => resolveProject(input.values.project as string | undefined);
function required(input: Input, name: string) {
  const value = input.values[name];
  if (typeof value !== 'string' || !value.trim()) throw new StudioError('INVALID_ARGUMENT', `--${name} is required`);
  return value;
}
function observed<T extends { exitCode?: number }>(command: string, data: T) {
  const result = success(command, data);
  if (data.exitCode) {
    process.exitCode = data.exitCode;
    result.status = data.exitCode === 3 ? 'not_assessed' : 'failed';
    result.error = { code: data.exitCode === 3 ? 'ASSESSMENT_INCOMPLETE' : 'CHECK_FAILED', message: 'Inspect the recorded observations and limitations.' };
  }
  return result;
}

export const prototypeRuntimeCommands: Record<string, Command> = {
  'prototype self-check': {
    description: 'Observe Keep/checklist declarations, or run one bounded aggregate game check', effect: 'process', minArgs: 1, maxArgs: 1,
    options: { project, browser, 'dry-run': dryRun, keep: { type: 'boolean', description: 'Read Keep pins only; no execution' },
      checklist: { type: 'boolean', description: 'Read brief checklist only; no execution' },
      keys: { type: 'string', description: 'Actual start/play input log for an aggregate check' }, seed: { type: 'string', description: 'Positive deterministic seed' } },
    run: async input => {
      if (input.values.keep || input.values.checklist) {
        if (input.values.keep && input.values.checklist || input.values.keys !== undefined || input.values.seed !== undefined || input.values.browser !== undefined)
          throw new StudioError('INVALID_ARGUMENT', 'Choose either --keep or --checklist without execution options');
        return success('prototype self-check', await inspectPrototypeSelfCheck(await root(input), input.args[0]!, input.values.keep ? 'keep' : 'checklist'));
      }
      return observed('prototype self-check', await runPrototypeSelfCheck(await root(input), input.args[0]!, {
        keys: required(input, 'keys'), seed: input.values.seed === undefined ? undefined : Number(input.values.seed),
        browser: input.values.browser as string | undefined, dryRun: !!input.values['dry-run'],
      }));
    },
  },
  'prototype check-record': {
    description: 'Validate current-round evidence and explicit judgments, record the outcome and close the round', effect: 'write', minArgs: 1, maxArgs: 1,
    options: { project, 'dry-run': dryRun, boots: { type: 'string', description: 'pass, fail[:reason], or not_run:not-assessed:reason' },
      shot: { type: 'string', description: 'Explicit screenshot judgment using the same result syntax' },
      outlines: { type: 'string', description: 'Explicit figures judgment using the same result syntax' } },
    run: async input => {
      const data = await recordPrototypeSelfCheck(await root(input), input.args[0]!, {
        boots: required(input, 'boots'), shot: required(input, 'shot'), outlines: required(input, 'outlines'),
      }, !!input.values['dry-run']);
      if ('plan' in data) {
        const { plan, ...rest } = data;
        return success('prototype check-record', { ...rest, ...describePlan({ ...plan, changes: plan.changes.filter(change => change.before !== change.after) }) });
      }
      return success('prototype check-record', data);
    },
  },
  'prototype grow-replay': {
    description: 'Record reference/copy/typescript/story replays with frozen inputs and actual comparison results', effect: 'process', minArgs: 1, maxArgs: 1,
    options: { project, browser, output, 'dry-run': dryRun, stage: { type: 'string', description: 'Required: reference, copy, typescript or story' },
      reference: { type: 'string', description: 'Immutable reference evidence directory; required after reference stage' },
      accepted: { type: 'string', description: 'Explicit accepted evidence directory for story; otherwise uses last accepted pointer' },
      seed: { type: 'string', description: 'Positive seed for reference (default 1)' }, log: { type: 'string', description: 'Reference input log; omitted selects BOT.end' },
      hookless: { type: 'boolean', description: 'Replay an imported game through its own loop; hidden state remains unassessed' },
      'stop-steps': { type: 'string', description: 'Reference replay steps, greater than 120 (default 3600)' },
      timeout: { type: 'string', description: 'Per-capture timeout in milliseconds' } },
    run: async input => observed('prototype grow-replay', await replayGrowth(await root(input), input.args[0]!, required(input, 'stage') as Parameters<typeof replayGrowth>[2], {
      output: required(input, 'output'), reference: input.values.reference as string | undefined, accepted: input.values.accepted as string | undefined,
      seed: input.values.seed === undefined ? undefined : Number(input.values.seed), log: input.values.log as string | undefined,
      hookless: input.values.hookless === undefined ? undefined : !!input.values.hookless,
      stopSteps: input.values['stop-steps'] === undefined ? undefined : Number(input.values['stop-steps']),
      browser: input.values.browser as string | undefined, timeoutMs: input.values.timeout === undefined ? undefined : Number(input.values.timeout), dryRun: !!input.values['dry-run'],
    })),
  },
  'prototype grow-accept': {
    description: 'Explicitly select a completed story replay as the next baseline while preserving its original differences', effect: 'write', minArgs: 2, maxArgs: 2,
    options: { project, output, 'dry-run': dryRun }, run: async input => {
      const { plan, ...data } = await acceptGrowth(await root(input), input.args[0]!, input.args[1]!, required(input, 'output'), { dryRun: !!input.values['dry-run'] });
      return success('prototype grow-accept', { ...data, ...describePlan({ ...plan, changes: plan.changes.filter(change => change.before !== change.after) }) });
    },
  },
  'prototype vendor': {
    description: 'Acquire pinned local Three.js bytes and provenance through an explicit preview/apply operation', effect: 'process', minArgs: 1, maxArgs: 1,
    options: { project, 'dry-run': dryRun, addon: { type: 'string', multiple: true, description: 'Repeatable Three.js addon path without .js' },
      mode: { type: 'string', description: 'auto, bundled or served (default auto)' }, 'allow-network': { type: 'boolean', description: 'Enable acquisition of the declared pinned dependencies' },
      'expect-plan': { type: 'string', description: 'Required destination/options planHash from the dry run' } },
    run: async input => {
      const data = await vendorThree(await root(input), input.args[0]!, { addons: input.values.addon as string[] | undefined,
        mode: input.values.mode as 'auto' | 'bundled' | 'served' | undefined, allowNetwork: !!input.values['allow-network'],
      }, !!input.values['dry-run'], input.values['expect-plan'] as string | undefined);
      return { ...observed('prototype vendor', data), warnings: data.warnings };
    },
  },
};
