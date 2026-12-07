import { readFile } from 'node:fs/promises';
import { StudioError } from './contract.js';
import { safePath } from './files.js';
import { prototypeName, writeNewDirectory } from './prototype.js';
import { capturePrototype } from './capture.js';

function steps(log: string): number {
  let count = 0;
  for (const token of log.trim().split(/\s+/).filter(Boolean)) {
    const wait = /^wait:(\d+(?:\.\d+)?)$/.exec(token);
    const hold = /^([A-Za-z0-9+]+)(?::(\d+(?:\.\d+)?))?$/.exec(token);
    if (wait) count += Math.round(Number(wait[1]) * 60);
    else if (/^click:(?:-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?|text=\S+)$/.test(token) || /^wheel:-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?,-?\d+$/.test(token)) count += 4;
    else if (hold) count += (hold[2] ? Math.max(1, Math.round(Number(hold[2]) * 60)) : 2) + 2;
    else throw new StudioError('INVALID_ARGUMENT', `Invalid replay token: ${token}`);
    if (!Number.isSafeInteger(count)) throw new StudioError('INVALID_ARGUMENT', 'Replay step count exceeds the supported integer range');
  }
  return count;
}
export function planImportCaptures(start: string, play: string) {
  if (!start.trim() || !play.trim() || /[\r\n\t]/.test(start + play)) throw new StudioError('INVALID_ARGUMENT', 'Start and play must be nonempty single-line input logs');
  const pre = `wait:1 ${start} wait:1`, prefix = steps(pre), one = steps(play) || 60;
  const log = pre + (' ' + play).repeat(Math.ceil(1800 / one));
  return [
    { name: 'first', log: 'wait:1', stopSteps: 60 }, { name: 'start', log: pre, stopSteps: prefix },
    { name: 'play-10s', log, stopSteps: prefix + 600 }, { name: 'play-30s', log, stopSteps: prefix + 1800 },
  ];
}
type Report = { exitCode: number; rows?: string[][]; uncaught?: string[] };
export function observeImportCapture(report: Report, baseline?: Report) {
  const screen = report.rows?.filter(row => row[0] === 'screen').at(-1);
  const previous = baseline?.rows?.filter(row => row[0] === 'screen').at(-1);
  const assessed = report.exitCode === 0 && !!screen?.[3];
  return { status: assessed ? 'recorded' : 'not_assessed', screenHash: screen?.[3] ?? null, drawn: screen?.[4] ?? null,
    errors: report.rows ? report.rows.filter(row => row[0] === 'crash' || row[0] === 'error' || row[0] === 'uncaught' && Number(row[1]) > 0).length + (report.uncaught?.length ?? 0) : null,
    comparison: !baseline ? null : !assessed || baseline.exitCode !== 0 || !previous?.[3] ? 'not_assessed' : previous[3] === screen![3] ? 'same' : 'differs', baselineHash: previous?.[3] ?? null };
}
export async function captureImportedPrototype(project: string, name: string,
  options: { start?: string; play?: string; check?: boolean; output?: string; browser?: string; timeoutMs?: number; dryRun?: boolean } = {}) {
  const folder = prototypeName(name), baseline = `${folder}/evidence/baseline`;
  let start = options.start, play = options.play;
  if (options.check && start === undefined && play === undefined) {
    const inputs = await readFile(await safePath(project, `${baseline}/inputs.txt`), 'utf8');
    start = /^start\t([^\r\n]*)$/m.exec(inputs)?.[1]; play = /^play\t([^\r\n]*)$/m.exec(inputs)?.[1];
  }
  const cases = planImportCaptures(start ?? '', play ?? '');
  const output = options.output ?? `${folder}/evidence/${options.check ? 'check' : 'baseline'}`;
  const baselinePath = await safePath(project, baseline), outputPath = await safePath(project, output);
  if (options.check && (outputPath === baselinePath || outputPath.startsWith(baselinePath + (process.platform === 'win32' ? '\\' : '/')))) {
    throw new StudioError('FILE_CONFLICT', 'Check evidence cannot replace or nest inside the immutable baseline', 4);
  }
  const inputs = { 'inputs.txt': Buffer.from(`start\t${start}\nplay\t${play}\n`) };
  // Exclusive evidence directory; later checks must choose a fresh output directory.
  const artifacts = await writeNewDirectory(project, output, inputs, !!options.dryRun);
  if (options.dryRun) return { project, folder, output, cases, artifacts, qualityAssessed: false };
  const runs = [];
  for (const entry of cases) {
    let report: Report, unavailable: string | null = null;
    try {
      report = await capturePrototype(project, folder, `${output}/${entry.name}`, { browser: options.browser,
        timeoutMs: options.timeoutMs ?? 300_000, hookless: true, log: entry.log, stopSteps: entry.stopSteps });
    } catch (error) {
      if (!(error instanceof StudioError) || !['DEPENDENCY_MISSING', 'ASSESSMENT_UNAVAILABLE'].includes(error.code)) throw error;
      unavailable = error.message; report = { exitCode: 3 };
    }
    let original: Report | undefined;
    if (options.check) {
      try { original = JSON.parse(await readFile(await safePath(project, `${baseline}/${entry.name}/report.json`), 'utf8')) as Report; }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error; original = { exitCode: 3 }; }
      if (!original || !Array.isArray(original.rows) || !original.rows.every(row => Array.isArray(row) && row.every(cell => typeof cell === 'string'))) original = { exitCode: 3 };
    }
    runs.push({ ...entry, ...observeImportCapture(report, original), exitCode: report.exitCode, unavailable, report: unavailable ? null : `${output}/${entry.name}/report.json` });
    if (report.exitCode === 130) break;
  }
  const exitCode = runs.some(run => run.exitCode === 124) ? 124 : runs.some(run => run.exitCode === 130) ? 130 : runs.some(run => run.exitCode === 5 || run.comparison === 'differs') ? 5 : runs.some(run => run.status === 'not_assessed' || run.comparison === 'not_assessed') ? 3 : 0;
  const summary = { project, folder, output, runs, exitCode, qualityAssessed: false, judgment: 'Four fresh hookless observations; human play, CSS animations, workers and pointer lock are not assessed.' };
  const summaryArtifacts = await writeNewDirectory(project, `${output}/summary`, { 'report.json': Buffer.from(JSON.stringify(summary, null, 2) + '\n') }, false);
  return { ...summary, artifacts, summaryArtifacts };
}
