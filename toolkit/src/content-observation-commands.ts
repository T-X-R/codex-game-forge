import { readFile, stat } from 'node:fs/promises';
import type { Command, Option } from './commands.js';
import { success, StudioError } from './contract.js';
import { safePath } from './files.js';
import { resolveProject } from './project.js';
import { readPlannedContent, scanContentFiles, contentBand, summarizeContentGap } from './content-count.js';
import { inspectInputs } from './inputs-check.js';

const project: Option = { type: 'string', description: 'Game workspace' };
async function inputText(root: string, input: string) {
  const limit = 8 * 1024 * 1024;
  let bytes: Buffer;
  if (input === '-') {
    if (process.stdin.isTTY) throw new StudioError('INVALID_ARGUMENT', 'Pipe the requested input text on stdin');
    const chunks: Buffer[] = []; let size = 0;
    for await (const chunk of process.stdin) {
      size += chunk.length;
      if (size > limit) throw new StudioError('INVALID_ARGUMENT', 'Input exceeds 8 MiB');
      chunks.push(Buffer.from(chunk));
    }
    bytes = Buffer.concat(chunks);
  } else {
    const path = await safePath(root, input), info = await stat(path);
    if (!info.isFile() || info.size > limit) throw new StudioError('INVALID_ARGUMENT', 'Input must be a regular UTF-8 file of at most 8 MiB');
    bytes = await readFile(path);
  }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { throw new StudioError('INVALID_ARGUMENT', 'Input must be valid UTF-8'); }
}
function observation<T extends { exitCode: number; warnings?: string[] }>(command: string, data: T) {
  const result = { ...success(command, data), warnings: data.warnings ?? [] };
  if (data.exitCode) {
    process.exitCode = data.exitCode;
    result.status = data.exitCode === 4 ? 'blocked' : 'not_assessed';
    result.error = { code: 'ASSESSMENT_INCOMPLETE', message: 'Inspect the reported missing inputs, layout and coverage limitations.' };
  }
  return result;
}
export const contentCommands: Record<string, Command> = {
  'content registry': {
    description: 'Observe planned entity/item counts, status and registry provenance', effect: 'read', options: { project },
    run: async ({ values }) => observation('content registry', await readPlannedContent(await resolveProject(values.project as string | undefined))),
  },
  'content found': {
    description: 'Count engine-specific content-file candidates with explicit coverage limits', effect: 'read',
    options: { project, engine: { type: 'string', description: 'Explicit Godot, Unity, Unreal or Web scan; otherwise use project settings' },
      files: { type: 'boolean', description: 'Include individual matched file observations' } },
    run: async ({ values }) => observation('content found', await scanContentFiles(await resolveProject(values.project as string | undefined),
      { engine: values.engine as string | undefined, files: !!values.files })),
  },
  'content band': {
    description: 'Classify FOUND / SPECIFIED using exact count thresholds; no quality verdict', effect: 'read', minArgs: 2, maxArgs: 2,
    options: { project }, run: ({ args }) => success('content band', contentBand(args[0]!, args[1]!)),
  },
  'content gap': {
    description: 'Summarize ordered system/type/specified/found TSV with excluded rows and signed totals', effect: 'read',
    options: { project, input: { type: 'string', description: 'Project-relative TSV file, or - for explicit stdin' } },
    run: async ({ values }) => {
      if (!values.input) throw new StudioError('INVALID_ARGUMENT', '--input is required');
      const root = await resolveProject(values.project as string | undefined);
      return observation('content gap', summarizeContentGap(await inputText(root, values.input as string)));
    },
  },
  'inputs check': {
    description: 'Observe declared file/directory/glob inputs in order, without reading their content into the result', effect: 'read', maxArgs: Number.MAX_SAFE_INTEGER,
    options: { project, from: { type: 'string', description: 'Additional project-relative spec list, or - for explicit stdin' } },
    run: async ({ args, values }) => {
      const root = await resolveProject(values.project as string | undefined);
      const fromText = values.from === undefined ? undefined : await inputText(root, values.from as string);
      return observation('inputs check', await inspectInputs(root, args, { fromText }));
    },
  },
};
