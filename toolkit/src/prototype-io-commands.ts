import { readFile } from 'node:fs/promises';
import type { Command, Option } from './commands.js';
import { success, StudioError } from './contract.js';
import { safePath } from './files.js';
import { resolveProject } from './project.js';
import { applyInstall, describePlan } from './install.js';
import { inspectPrototypeImport, planPrototypeImportRecord, verifyPrototypeBaseline } from './prototype-import.js';
import { captureImportedPrototype } from './prototype-import-captures.js';
import { saveReferences, type ReferenceInput } from './references-save.js';
import { exportItchZip } from './itch-zip.js';

const project: Option = { type: 'string', description: 'Game workspace' };
const dryRun: Option = { type: 'boolean', description: 'Preview without writing or starting processes' };
function observed<T extends { exitCode: number }>(command: string, data: T) {
  const result = success(command, data);
  if (data.exitCode) {
    process.exitCode = data.exitCode;
    result.status = data.exitCode === 3 || data.exitCode === 4 ? 'not_assessed' : 'failed';
    result.error = { code: data.exitCode === 3 || data.exitCode === 4 ? 'ASSESSMENT_INCOMPLETE' : 'CHECK_FAILED',
      message: 'Inspect per-item results and written artifacts; incomplete work is not acceptance.' };
  }
  return result;
}
export const prototypeIoCommands: Record<string, Command> = {
  'prototype inspect': {
    description: 'Classify a standalone page, game directory or engine export and observe source bytes', effect: 'read', minArgs: 1, maxArgs: 2,
    options: { project }, run: async ({ args, values }) => success('prototype inspect', await inspectPrototypeImport(
      await resolveProject(values.project as string | undefined), args[0]!, args[1])),
  },
  'prototype verify': {
    description: 'Compare the original source with actual raw blobs in an existing baseline tag', effect: 'read', minArgs: 2, maxArgs: 2,
    options: { project }, run: async ({ args, values }) => {
      const data = await verifyPrototypeBaseline(await resolveProject(values.project as string | undefined), args[0]!, args[1]!);
      return observed('prototype verify', { ...data, exitCode: data.complete ? 0 : 5 });
    },
  },
  'prototype record': {
    description: 'Record verified import bytes and missing provenance while preserving existing records', effect: 'write', minArgs: 2, maxArgs: 2,
    options: { project, 'dry-run': dryRun }, run: async ({ args, values }) => {
      const { plan, ...data } = await planPrototypeImportRecord(await resolveProject(values.project as string | undefined), args[0]!, args[1]!);
      if (!values['dry-run']) await applyInstall(plan);
      return success('prototype record', { ...data, ...describePlan({ ...plan, changes: plan.changes.filter(change => change.before !== change.after) }), dryRun: !!values['dry-run'] });
    },
  },
  'prototype baseline-capture': {
    description: 'Record four fresh hookless import observations, or compare them with an immutable baseline', effect: 'process', minArgs: 1, maxArgs: 1,
    options: { project, 'dry-run': dryRun, start: { type: 'string', description: 'Actual input log to start the game' },
      play: { type: 'string', description: 'Actual play input log repeated for 10/30-second observations' },
      check: { type: 'boolean', description: 'Compare with baseline; omitted logs reuse baseline inputs' },
      output: { type: 'string', description: 'New project-relative evidence directory' },
      browser: { type: 'string', description: 'Installed Chromium-family executable' },
      timeout: { type: 'string', description: 'Per-capture maximum real time in milliseconds' } },
    run: async ({ args, values }) => {
      const data = await captureImportedPrototype(await resolveProject(values.project as string | undefined), args[0]!, {
        start: values.start as string | undefined, play: values.play as string | undefined, check: !!values.check,
        output: values.output as string | undefined, browser: values.browser as string | undefined,
        timeoutMs: values.timeout === undefined ? undefined : Number(values.timeout), dryRun: !!values['dry-run'],
      });
      return observed('prototype baseline-capture', { ...data, exitCode: 'exitCode' in data ? data.exitCode : 0 });
    },
  },
  'package zip': {
    description: 'Export a build directory as a verified ZIP with a top-level index.html and advisory size observations', effect: 'write', maxArgs: 1,
    options: { project, 'dry-run': dryRun, output: { type: 'string', description: 'Project-relative ZIP destination outside the build folder' },
      'expect-plan': { type: 'string', description: 'Required preview planHash before creating or replacing the ZIP' } },
    run: async ({ args, values }) => observed('package zip', await exportItchZip(await resolveProject(values.project as string | undefined),
      { dist: args[0], output: values.output as string | undefined }, !!values['dry-run'], values['expect-plan'] as string | undefined)),
  },
  'references save': {
    description: 'Preserve explicit local image bytes with deduplication and per-input results; never search session logs', effect: 'write', maxArgs: Number.MAX_SAFE_INTEGER,
    options: { project, 'dry-run': dryRun, input: { type: 'string', description: 'Project-relative JSON array of paths or objects with path/source/mediaType' } },
    run: async ({ args, values }) => {
      const root = await resolveProject(values.project as string | undefined);
      const inputs: ReferenceInput[] = [...args];
      if (values.input !== undefined) {
        let extra: unknown;
        try { extra = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await readFile(await safePath(root, values.input as string)))); }
        catch (error) { if (error instanceof StudioError) throw error; throw new StudioError('INVALID_ARGUMENT', 'Reference input must be a readable UTF-8 JSON array'); }
        if (!Array.isArray(extra)) throw new StudioError('INVALID_ARGUMENT', 'Reference input must be a JSON array');
        inputs.push(...extra);
      }
      const { plan, ...data } = await saveReferences(root, inputs, { dryRun: !!values['dry-run'] });
      return { ...observed('references save', { ...data, ...describePlan({ ...plan, changes: plan.changes.filter(change => change.before !== change.after) }) }), warnings: data.warnings };
    },
  },
};
