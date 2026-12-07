import { metadata } from './metadata.js';
import { success, StudioError, type Result } from './contract.js';
import { resolveProject } from './project.js';
import { readSettings } from './config.js';
import { setupCommands } from './setup-commands.js';
import { gameCommands } from './game-commands.js';
import { planConfigSet } from './config-write.js';
import { applyInstall, describePlan } from './install.js';
import { planCheckpointSave, showCheckpoint } from './checkpoint.js';
import { readText, safePath } from './files.js';
import { resolve } from 'node:path';
import { planConfigMigration } from './config-migrate.js';
import { readHookInput } from './hooks/input.js';
import { dispatchHook } from './hooks/dispatch.js';
import { startupHandler } from './hooks/startup.js';
import { lifecycleHandler, registerAgentArtifact } from './hooks/lifecycle.js';
import { writeGuardHandler } from './hooks/write-guards.js';
import { commandGuards } from './hooks/command-guards.js';
import { postOperationHandler } from './hooks/post-operation.js';
import { observeSkillInstructions, observeAgentInstructions, observeCompatibility } from './instruction-observations.js';
import { planCheckpointHistory, readCheckpointText } from './checkpoint-history.js';
import { contentCommands } from './content-observation-commands.js';
import { planConfigInit } from './config-init.js';

export interface Option { type: 'string' | 'boolean'; description: string; multiple?: boolean }
export interface Input { args: string[]; values: Record<string, string | (string | boolean)[] | boolean | undefined> }
export interface Command {
  description: string;
  effect: 'read' | 'write' | 'process';
  options?: Record<string, Option>;
  minArgs?: number;
  maxArgs?: number;
  run(input: Input): Promise<Result> | Result;
}
export const commonOptions: Record<string, Option> = {
  json: { type: 'boolean', description: 'Return a single JSON result' },
  help: { type: 'boolean', description: 'Show command usage' },
};
const instructionOptions: Record<string, Option> = {
  project: { type: 'string', description: 'Game workspace with public instruction files' },
  skill: { type: 'string', description: 'Concrete Skill folder name, or all' },
  role: { type: 'string', description: 'Concrete role stem, or all; exclusive with --skill' },
};
export const commands: Record<string, Command> = {
  ...setupCommands,
  ...gameCommands,
  ...contentCommands,
  'config init': {
    description: 'Create schema-only project configuration without installing the toolkit or choosing settings', effect: 'write',
    options: { project: { type: 'string', description: 'Existing directory (default current directory)' },
      'dry-run': { type: 'boolean', description: 'Preview configuration creation without writing files' } },
    run: async ({ values }) => {
      const { plan, warnings, ...data } = await planConfigInit(resolve(values.project as string ?? '.'));
      if (!values['dry-run']) await applyInstall(plan);
      return { ...success('config init', { ...data, ...describePlan({ ...plan, changes: plan.changes.filter(change => change.before !== change.after) }),
        readGuards: plan.changes.filter(change => change.before === change.after).map(change => change.path), dryRun: !!values['dry-run'] }), warnings };
    },
  },
  'instruction skill': {
    description: 'Observe native Skill structure without assigning semantic scores', effect: 'read',
    options: { project: instructionOptions.project!, skill: instructionOptions.skill! },
    run: async ({ values }) => success('instruction skill', await observeSkillInstructions(
      await resolveProject(values.project as string | undefined), { skill: values.skill as string | undefined })),
  },
  'instruction agents': {
    description: 'Observe role metadata, delegation briefs and distinctive-word overlap', effect: 'read', options: instructionOptions,
    run: async ({ values }) => {
      if (values.role && values.skill) throw new StudioError('INVALID_ARGUMENT', 'Select --role or --skill, not both');
      return success('instruction agents', await observeAgentInstructions(await resolveProject(values.project as string | undefined),
        { role: values.role as string | undefined, skill: values.skill as string | undefined }));
    },
  },
  'instruction compat': {
    description: 'Inventory public instruction features and locations without asserting host support', effect: 'read', options: instructionOptions,
    run: async ({ values }) => {
      if (values.role && values.skill) throw new StudioError('INVALID_ARGUMENT', 'Select --role or --skill, not both');
      return success('instruction compat', await observeCompatibility(await resolveProject(values.project as string | undefined),
        { role: values.role as string | undefined, skill: values.skill as string | undefined }));
    },
  },
  'hooks dispatch': {
    description: 'Internal pinned Hook entrypoint; reads one native event from stdin', effect: 'write', minArgs: 1, maxArgs: 1,
    options: { project: { type: 'string', description: 'Installed game workspace' } },
    run: async ({ args, values }) => {
      const input = await readHookInput(process.stdin);
      if (input.event !== args[0]) throw new StudioError('INVALID_HOOK_INPUT', 'Input event differs from the configured handler event');
      const root = await resolveProject(values.project as string | undefined);
      const output = await dispatchHook(input, root, [startupHandler, commandGuards, writeGuardHandler, postOperationHandler, lifecycleHandler]);
      return success('hooks dispatch', { output });
    },
  },
  'agent expect': {
    description: 'Record an explicit output contract for a real session and child identity', effect: 'write', minArgs: 1, maxArgs: 1,
    options: { project: { type: 'string', description: 'Game workspace' },
      'session-id': { type: 'string', description: 'Actual parent session identity' },
      'agent-id': { type: 'string', description: 'Actual child identity returned by the host' } },
    run: async ({ args, values }) => {
      if (!values['session-id'] || !values['agent-id']) throw new StudioError('INVALID_ARGUMENT', 'Both --session-id and --agent-id are required');
      const data = await registerAgentArtifact(await resolveProject(values.project as string | undefined), {
        sessionId: values['session-id'] as string, agentId: values['agent-id'] as string, path: args[0]!,
      });
      return { ...success('agent expect', data), warnings: data.warning ? [data.warning] : [] };
    },
  },
  'config migrate': {
    description: 'Convert legacy settings atomically, or separately retire verified legacy stage/review files', effect: 'write',
    options: { project: { type: 'string', description: 'Legacy or attached project directory (default current directory)' },
      'dry-run': { type: 'boolean', description: 'Preview conversion or finalization without writing files' },
      finalize: { type: 'boolean', description: 'Remove only preserved legacy stage/review files after report review' } },
    run: async ({ values }) => {
      const result = await planConfigMigration(resolve(values.project as string ?? '.'), { finalize: !!values.finalize });
      const { plan, warnings, ...data } = result;
      if (!values['dry-run']) await applyInstall(plan);
      const changes = plan.changes.filter(change => change.before !== change.after);
      return { ...success('config migrate', { ...data, ...describePlan({ ...plan, changes }),
        readGuards: plan.changes.filter(change => change.before === change.after).map(change => change.path),
        dryRun: !!values['dry-run'] }), warnings };
    },
  },
  'checkpoint show': {
    description: 'Read a bounded recovery record and observe current Git state', effect: 'read',
    options: { project: { type: 'string', description: 'Game workspace directory' } },
    run: async ({ values }) => {
      const data = await showCheckpoint(await resolveProject(values.project as string | undefined));
      return { ...success('checkpoint show', data), warnings: data.warnings };
    },
  },
  'checkpoint save': {
    description: 'Replace the checkpoint region after verifying its previously observed hash', effect: 'write',
    options: { project: { type: 'string', description: 'Game workspace directory' },
      input: { type: 'string', description: 'Project-relative Markdown file containing the checkpoint body' },
      'expect-hash': { type: 'string', description: 'Required sha256 from checkpoint show, or missing for a new record' },
      'event-id': { type: 'string', description: 'Stable event identifier for idempotent lifecycle retries' },
      'dry-run': { type: 'boolean', description: 'Describe changes without writing files' } },
    run: async ({ values }) => {
      const root = await resolveProject(values.project as string | undefined);
      if (!values.input) throw new StudioError('INVALID_ARGUMENT', '--input is required');
      const input = await readText(await safePath(root, values.input as string));
      if (input === null) throw new StudioError('INVALID_ARGUMENT', 'Checkpoint input file does not exist');
      const { plan, warnings, duplicate, eventId } = await planCheckpointSave(root, input,
        values['expect-hash'] as string | undefined, values['event-id'] as string | undefined);
      if (!values['dry-run']) await applyInstall(plan);
      return { ...success('checkpoint save', { ...describePlan(plan), duplicate, eventId, dryRun: !!values['dry-run'] }), warnings };
    },
  },
  'checkpoint append': {
    description: 'Append authorized narrative once while preserving the checkpoint and prior bytes', effect: 'write',
    options: { project: { type: 'string', description: 'Game workspace' }, input: { type: 'string', description: 'Project-relative narrative draft' },
      'expect-hash': { type: 'string', description: 'Whole-file sha256 from checkpoint show, or missing' },
      'event-id': { type: 'string', description: 'Stable identifier for retrying this append' },
      'dry-run': { type: 'boolean', description: 'Preview without writing' } },
    run: async ({ values }) => {
      const root = await resolveProject(values.project as string | undefined);
      if (!values.input) throw new StudioError('INVALID_ARGUMENT', '--input is required');
      const input = await readCheckpointText(root, values.input as string);
      if (input === null) throw new StudioError('INVALID_ARGUMENT', 'Narrative input file does not exist');
      const { plan, warnings, ...data } = await planCheckpointHistory(root, 'append', { input,
        expectedHash: values['expect-hash'] as string | undefined, eventId: values['event-id'] as string | undefined });
      if (!values['dry-run']) await applyInstall(plan);
      return { ...success('checkpoint append', { ...data, ...describePlan(plan), dryRun: !!values['dry-run'] }), warnings };
    },
  },
  'checkpoint rotate': {
    description: 'Explicitly archive narrative and reset Notes while preserving checkpoint bytes', effect: 'write',
    options: { project: { type: 'string', description: 'Game workspace' },
      'expect-hash': { type: 'string', description: 'Whole-file sha256 from checkpoint show, or missing' },
      'event-id': { type: 'string', description: 'Stable identifier for retrying this rotation' },
      'dry-run': { type: 'boolean', description: 'Preview without writing' } },
    run: async ({ values }) => {
      const { plan, warnings, ...data } = await planCheckpointHistory(await resolveProject(values.project as string | undefined), 'rotate', {
        expectedHash: values['expect-hash'] as string | undefined, eventId: values['event-id'] as string | undefined });
      if (!values['dry-run']) await applyInstall(plan);
      return { ...success('checkpoint rotate', { ...data, ...describePlan(plan), dryRun: !!values['dry-run'] }), warnings };
    },
  },
  'config set': {
    description: 'Write one project setting and synchronize the stage mirror when applicable', effect: 'write', minArgs: 2, maxArgs: 2,
    options: { project: { type: 'string', description: 'Game workspace directory' },
      local: { type: 'boolean', description: 'Write an allowed personal override to project.local.yaml' },
      'dry-run': { type: 'boolean', description: 'Describe changes without writing files' } },
    run: async ({ args, values }) => {
      const root = await resolveProject(values.project as string | undefined);
      const { plan, warnings } = await planConfigSet(root, args[0]!, args[1]!, !!values.local);
      if (!values['dry-run']) await applyInstall(plan);
      return { ...success('config set', { ...describePlan(plan), dryRun: !!values['dry-run'] }), warnings };
    },
  },
  'config get': {
    description: 'Read effective project settings with provenance', effect: 'read', maxArgs: 1,
    options: { project: { type: 'string', description: 'Game workspace directory' },
      system: { type: 'string', description: 'Resolve the workflow tier for a named system' } },
    run: async ({ args, values }) => {
      const root = await resolveProject(values.project as string | undefined);
      const { settings, annotations, warnings } = await readSettings(root, args.length ? args : undefined, { system: values.system as string | undefined });
      return { ...success('config get', { project: root, settings, annotations }), warnings };
    },
  },
  status: {
    description: 'Inspect recorded project configuration without guessing its stage', effect: 'read',
    options: { project: { type: 'string', description: 'Game workspace directory' } },
    run: async ({ values }) => {
      const root = await resolveProject(values.project as string | undefined);
      const { settings, warnings } = await readSettings(root, ['engine.name', 'engine.version', 'project.stage', 'modes.rigor', 'modes.automation']);
      return { ...success('status', { project: root, settings }), warnings };
    },
  },
  version: {
    description: 'Show the running toolkit version', effect: 'read',
    run: () => success('version', { name: metadata.name, version: metadata.version }),
  },
  schema: {
    description: 'Describe an implemented command', effect: 'read', minArgs: 1, maxArgs: 2,
    run: ({ args }) => {
      const name = args.join(' ');
      const command = commands[name];
      if (!Object.hasOwn(commands, name) || !command) throw new StudioError('INVALID_ARGUMENT', `Unknown command: ${name}`);
      return success('schema', { name, description: command.description, effect: command.effect,
        minArgs: command.minArgs ?? 0, maxArgs: command.maxArgs ?? 0,
        options: { ...commonOptions, ...command.options } });
    },
  },
};
