import { lstat, readFile, writeFile } from 'node:fs/promises';
import { canonicalRoot, hash, readText, safePath } from './files.js';
import { capturePrototype } from './capture.js';
import { prototypeName, writeNewDirectory } from './prototype.js';
import { applyInstall, type InstallPlan } from './install.js';
import { metadata } from './metadata.js';
import { StudioError } from './contract.js';

type Stage = 'reference' | 'copy' | 'typescript' | 'story';
interface Parameters { seed: number; stopSteps: number; traceFromStep: number; hookless: boolean; log: string | null; bot: 'end' | null; botSource: string | null; botSha256: string | null }
interface CaptureEvidence { directory: string; reportHash: string; screenshotHash: string; rows: string[][]; uncaught: string[]; exitCode: number; complete: boolean; errors: number; parameters: Parameters }
interface CaptureRecord { directory: string; exitCode: number; reportHash: string | null; screenshotHash: string | null; reason: string | null }
interface Comparison { match: boolean | null; rowsMatch: boolean | null; screenshotMatch: boolean | null; firstDifference: { index: number; was: string[] | null; now: string[] | null } | null; reason: string | null }
interface GrowthRecord { schemaVersion: 1; name: string; stage: Stage; parameters: Parameters; reference: { directory: string; sha256: string } | null;
  against: { kind: 'reference' | 'accepted'; directory: string } | null; captures: CaptureRecord[]; comparison: Comparison; exitCode: number }
const meaningful = new Set(['scene', 'state', 'frame', 'screen', 'end', 'left', 'noexit', 'stuck', 'crash', 'error', 'playinput', 'nonfinite', 'staged', 'recovered', 'norecover', 'badinput']);
const acceptedPointer = (name: string) => `production/qa/evidence/grow-${name}/accepted-baseline.json`;
const json = (value: unknown) => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const unavailable = (message: string): never => { throw new StudioError('ASSESSMENT_INCOMPLETE', message, 3); };
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const unassessed = (reason: string): Comparison => ({ match: null, rowsMatch: null, screenshotMatch: null, firstDifference: null, reason });

/** The source's ordered comparison excludes clocks/browser paths, and truncates done and uncaught. */
export function normalizeGrowthRows(rows: string[][], uncaught: string[] = []) {
  const result = rows.flatMap(row => meaningful.has(row[0]!) ? [row] : row[0] === 'done' ? [row.slice(0, 5)] : row[0] === 'uncaught' ? [row.slice(0, 2)] : []);
  if (!rows.some(row => row[0] === 'uncaught')) result.push(['uncaught', String(uncaught.length)]);
  return result;
}
export function compareGrowthEvidence(before: Pick<CaptureEvidence, 'rows' | 'uncaught' | 'screenshotHash'>, after: Pick<CaptureEvidence, 'rows' | 'uncaught' | 'screenshotHash'>): Comparison {
  const a = normalizeGrowthRows(before.rows, before.uncaught), b = normalizeGrowthRows(after.rows, after.uncaught);
  let firstDifference: Comparison['firstDifference'] = null;
  for (let index = 0; index < Math.max(a.length, b.length); index++) if (!equal(a[index], b[index])) {
    firstDifference = { index, was: a[index] ?? null, now: b[index] ?? null }; break;
  }
  const screenshotMatch = before.screenshotHash === after.screenshotHash;
  return { match: !firstDifference && screenshotMatch, rowsMatch: !firstDifference, screenshotMatch, firstDifference,
    reason: firstDifference ? 'Ordered game observations differ' : !screenshotMatch ? 'Screenshot bytes differ' : null };
}
async function parseFile(project: string, path: string): Promise<{ value: Record<string, any>; bytes: Buffer }> {
  const text = await readText(await safePath(project, path));
  if (text === null) return unavailable(`Missing evidence: ${path}`);
  try { const value = JSON.parse(text); if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(); return { value, bytes: Buffer.from(text) }; }
  catch { return unavailable(`Malformed evidence: ${path}`); }
}
function checkParameters(value: any): asserts value is Parameters {
  if (!value || !Number.isSafeInteger(value.seed) || value.seed < 1 || !Number.isSafeInteger(value.stopSteps) || value.stopSteps <= 120
    || value.traceFromStep !== value.stopSteps - 120 || typeof value.hookless !== 'boolean'
    || !((typeof value.log === 'string' && value.bot === null && value.botSource === null && value.botSha256 === null)
      || (value.log === null && value.bot === 'end' && typeof value.botSource === 'string' && /^[a-f0-9]{64}$/.test(value.botSha256)))) unavailable('Invalid saved growth replay parameters');
}
async function captureEvidence(project: string, directory: string, parameters: Parameters): Promise<CaptureEvidence> {
  const { value, bytes } = await parseFile(project, `${directory}/report.json`);
  if (!Array.isArray(value.rows) || !value.rows.every((row: unknown) => Array.isArray(row) && row.every(item => typeof item === 'string'))
    || !Array.isArray(value.uncaught) || !value.uncaught.every((item: unknown) => typeof item === 'string') || !Number.isInteger(value.exitCode)) unavailable('Capture report does not contain actual runner observations');
  if (value.seed !== parameters.seed || value.stopSteps !== parameters.stopSteps || value.traceFromStep !== parameters.traceFromStep || !!value.hookless !== parameters.hookless
    || (parameters.bot ? value.bot !== parameters.bot || value.botSource !== parameters.botSource : value.log !== parameters.log)) unavailable('Capture parameters differ from the saved growth replay');
  let screenshot: Buffer;
  try { screenshot = await readFile(await safePath(project, `${directory}/screenshot.png`)); }
  catch { return unavailable(`Missing captured screenshot: ${directory}`); }
  if (!screenshot.length) return unavailable(`Empty captured screenshot: ${directory}`);
  const errors = value.rows.filter((row: string[]) => ['crash', 'error', 'nonfinite', 'badinput', 'botfail'].includes(row[0]!) || row[0] === 'uncaught' && Number(row[1]) > 0).length + value.uncaught.length;
  const complete = value.replayComplete === true && value.rows.some((row: string[]) => row[0] === 'done' && ['stop', 'log finished'].includes(row[3]!));
  return { directory, reportHash: hash(bytes), screenshotHash: hash(screenshot), rows: value.rows, uncaught: value.uncaught, exitCode: value.exitCode, complete, errors, parameters };
}
function verifyRun(evidence: CaptureEvidence) {
  if (evidence.exitCode !== 0 || !evidence.complete || evidence.errors) unavailable(`Replay was not complete and error-free: ${evidence.directory}`);
}
async function loadGrowth(project: string, directory: string, name: string) {
  const parsed = await parseFile(project, `${directory}/growth.json`), record = parsed.value as GrowthRecord;
  if (record.schemaVersion !== 1 || record.name !== name || !['reference', 'copy', 'typescript', 'story'].includes(record.stage) || !Array.isArray(record.captures)) unavailable('Growth record does not match this prototype');
  checkParameters(record.parameters);
  const captures: CaptureEvidence[] = [];
  for (const expected of record.captures) {
    if (typeof expected.directory !== 'string' || !expected.directory.startsWith(`${directory}/`)) unavailable('Growth capture must be inside its own evidence directory');
    const actual = await captureEvidence(project, expected.directory, record.parameters);
    if (actual.reportHash !== expected.reportHash || actual.screenshotHash !== expected.screenshotHash) unavailable('Captured evidence changed after its growth record');
    captures.push(actual);
  }
  return { record, captures, bytes: parsed.bytes, directory };
}
async function referenceEvidence(project: string, directory: string, name: string, requireStable = true) {
  const reference = await loadGrowth(project, directory, name);
  if (reference.record.stage !== 'reference' || reference.captures.length !== 2) unavailable('Two original reference runs are required');
  reference.captures.forEach(verifyRun);
  const stable = compareGrowthEvidence(reference.captures[0]!, reference.captures[1]!).match === true;
  if (requireStable && !stable) unavailable('Original reference runs are not repeatable; exact equivalence is not assessed');
  if (reference.record.parameters.botSource) {
    const bot = await readFile(await safePath(project, reference.record.parameters.botSource));
    if (hash(bot) !== reference.record.parameters.botSha256) unavailable('Saved reference bot changed; do not silently change replay inputs');
  }
  return { ...reference, stable };
}
async function acceptedEvidence(project: string, directory: string, name: string, reference: Awaited<ReturnType<typeof referenceEvidence>>, expectedHash?: string) {
  const { value, bytes } = await parseFile(project, `${directory}/accepted.json`);
  if (expectedHash && hash(bytes) !== expectedHash) unavailable('The last accepted baseline changed after its pointer was recorded');
  if (value.schemaVersion !== 1 || value.name !== name || value.decision !== 'explicit-intended-change'
    || value.reference?.directory !== reference.directory || value.reference?.sha256 !== hash(reference.bytes)
    || !equal(value.parameters, reference.record.parameters)) unavailable('Accepted baseline does not belong to this exact reference');
  const story = await readFile(await safePath(project, `${directory}/story.json`));
  if (hash(story) !== value.sourceStory?.sha256) unavailable('Accepted story provenance changed');
  const evidence = await captureEvidence(project, `${directory}/capture`, reference.record.parameters);
  if (evidence.reportHash !== value.capture?.reportHash || evidence.screenshotHash !== value.capture?.screenshotHash) unavailable('Accepted capture changed');
  verifyRun(evidence); return evidence;
}

export async function replayGrowth(input: string, name: string, stage: Stage, options: { output: string; reference?: string; accepted?: string;
  seed?: number; log?: string; hookless?: boolean; stopSteps?: number; browser?: string; timeoutMs?: number; dryRun?: boolean }) {
  const project = await canonicalRoot(input), source = prototypeName(name);
  if (!['reference', 'copy', 'typescript', 'story'].includes(stage)) throw new StudioError('INVALID_ARGUMENT', 'Replay stage must be reference, copy, typescript or story');
  if (options.accepted && stage !== 'story') throw new StudioError('INVALID_ARGUMENT', 'An accepted baseline applies only to story replay');
  const output = await safePath(project, options.output);
  try { await lstat(output); throw new StudioError('FILE_CONFLICT', 'Growth evidence requires a fresh output directory', 4); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  let parameters: Parameters, baseline: CaptureEvidence | null = null, reference: GrowthRecord['reference'] = null;
  let against: GrowthRecord['against'] = null, bot: Buffer | null = null, stable = true;
  if (stage === 'reference') {
    if (options.reference) throw new StudioError('INVALID_ARGUMENT', 'A new reference does not consume another reference');
    parameters = { seed: options.seed ?? 1, stopSteps: options.stopSteps ?? 3600, traceFromStep: (options.stopSteps ?? 3600) - 120,
      hookless: options.hookless ?? false, log: options.log ?? null, bot: options.log === undefined ? 'end' : null, botSource: null, botSha256: null };
    if (parameters.bot) {
      try { bot = await readFile(await safePath(project, `${source}/bot.js`)); }
      catch { return unavailable('No explicit input log and no prototype bot.js; nothing plays the game'); }
      parameters.botSource = `${options.output}/bot.js`; parameters.botSha256 = hash(bot);
    }
    checkParameters(parameters);
  } else {
    if (!options.reference) return unavailable('Choose the immutable reference evidence directory first');
    const original = await referenceEvidence(project, options.reference, name, false);
    stable = original.stable;
    parameters = original.record.parameters; reference = { directory: options.reference, sha256: hash(original.bytes) };
    for (const key of ['seed', 'log', 'hookless', 'stopSteps'] as const) if (options[key] !== undefined && options[key] !== parameters[key]) {
      throw new StudioError('INVALID_ARGUMENT', `Later growth replays must retain the reference ${key}`);
    }
    baseline = original.captures[0]!; against = { kind: 'reference', directory: options.reference };
    if (stage === 'story') {
      let accepted = options.accepted, acceptedHash: string | undefined;
      if (!accepted && await readText(await safePath(project, acceptedPointer(name))) !== null) {
        const { value: pointer } = await parseFile(project, acceptedPointer(name));
        if (pointer.schemaVersion !== 1 || pointer.name !== name || typeof pointer.directory !== 'string' || !/^[a-f0-9]{64}$/.test(pointer.sha256)
          || pointer.reference?.directory !== options.reference || pointer.reference?.sha256 !== hash(original.bytes)) unavailable('The last accepted pointer is invalid or belongs to a different reference');
        accepted = pointer.directory; acceptedHash = pointer.sha256;
      }
      if (accepted) {
        if (!stable) unavailable('An unstable reference cannot have an accepted comparison baseline');
        baseline = await acceptedEvidence(project, accepted, name, original, acceptedHash); against = { kind: 'accepted', directory: accepted };
      }
    }
  }
  const folder = stage === 'reference' ? source : 'dist-single';
  if (await readText(await safePath(project, `${folder}/index.html`)) === null) return unavailable(`No ${folder}/index.html; ${stage === 'reference' ? 'select an existing prototype' : 'run the actual build:single first'}`);
  const runs = stage === 'reference' ? ['reference', 'reference-repeat'] : [stage];
  const plan = { project, name, stage, source: folder, output: options.output, parameters, reference, against, runs,
    judgment: parameters.hookless ? 'Screens and observed errors only; hidden-state equivalence and human play acceptance are not assessed.' : 'Deterministic recorded observations only; human play and design acceptance are not assessed.' };
  if (options.dryRun) return { ...plan, exitCode: 0, dryRun: true, comparison: unassessed('Dry run; no game was played') };
  await writeNewDirectory(project, options.output, { 'replay.json': json(parameters), ...(bot ? { 'bot.js': bot } : {}) }, false);
  const captures: CaptureRecord[] = [], actual: CaptureEvidence[] = [];
  for (const run of runs) {
    const directory = `${options.output}/${run}`;
    let runExit: number | null = null;
    try {
      const result = await capturePrototype(project, folder, directory, { seed: parameters.seed, stopSteps: parameters.stopSteps,
        traceFromStep: parameters.traceFromStep, hookless: parameters.hookless, ...(parameters.bot ? { bot: parameters.bot, botSource: parameters.botSource! } : { log: parameters.log! }),
        browser: options.browser, timeoutMs: options.timeoutMs });
      runExit = result.exitCode;
      const evidence = await captureEvidence(project, directory, parameters); actual.push(evidence);
      captures.push({ directory, exitCode: result.exitCode, reportHash: evidence.reportHash, screenshotHash: evidence.screenshotHash, reason: null });
      if ([124, 130].includes(result.exitCode)) break;
    } catch (error) { captures.push({ directory, exitCode: runExit && runExit !== 0 ? runExit : error instanceof StudioError ? error.exitCode : 3, reportHash: null, screenshotHash: null, reason: (error as Error).message }); break; }
  }
  const usable = captures.length === runs.length && actual.length === runs.length && actual.every(item => item.exitCode === 0 && item.complete && item.errors === 0);
  const comparison = usable && !stable ? unassessed('Original reference runs differ; current screenshots/errors were recorded, but exact equivalence is not assessed') : usable ? compareGrowthEvidence(stage === 'reference' ? actual[0]! : baseline!, stage === 'reference' ? actual[1]! : actual[0]!)
    : unassessed('A requested capture is missing, incomplete, failed or contains errors; equal failures cannot establish repeatability');
  const failed = captures.find(run => [130, 124, 5].includes(run.exitCode));
  const exitCode = failed?.exitCode ?? (actual.some(item => item.errors > 0) ? 5 : !usable || comparison.match === null ? 3 : comparison.match === false ? 5 : 0);
  const record: GrowthRecord = { schemaVersion: 1, name, stage, parameters, reference, against, captures, comparison, exitCode };
  const report = { ...record, ...plan, errors: actual.reduce((sum, item) => sum + item.errors, 0),
    observedFrameCounts: actual.map(item => item.rows.filter(row => row[0] === 'frame').length),
    warnings: ['Trace rows cover only frames actually emitted; early termination may not reach the requested final two-second trace.',
      ...(parameters.hookless ? ['Hookless state is opaque; a match establishes only the recorded observable comparison.'] : [])] };
  await writeFile(await safePath(project, `${options.output}/growth.json`), json(report), { flag: 'wx' });
  return report;
}

/** Explicit acceptance records intended differences; it never edits or relabels the original run. */
export async function acceptGrowth(input: string, name: string, storyDirectory: string, output: string, options: { dryRun?: boolean } = {}) {
  const project = await canonicalRoot(input); prototypeName(name);
  const story = await loadGrowth(project, storyDirectory, name);
  if (story.record.stage !== 'story' || story.captures.length !== 1 || !story.record.reference) unavailable('A completed story replay is required before acceptance');
  const evidence = story.captures[0]!; verifyRun(evidence);
  const reference = await referenceEvidence(project, story.record.reference!.directory, name);
  if (hash(reference.bytes) !== story.record.reference!.sha256 || !equal(story.record.parameters, reference.record.parameters)) unavailable('The story reference or replay parameters changed');
  if (typeof story.record.comparison?.match !== 'boolean') unavailable('An unassessed comparison cannot become an accepted baseline');
  const compared = story.record.against?.kind === 'accepted'
    ? await acceptedEvidence(project, story.record.against.directory, name, reference) : reference.captures[0]!;
  if (!equal(story.record.comparison, compareGrowthEvidence(compared, evidence))) unavailable('The story comparison does not match its captured observations');
  try { await lstat(await safePath(project, output)); throw new StudioError('FILE_CONFLICT', 'Acceptance requires a new evidence directory; prior baselines remain intact', 4); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  const report = { schemaVersion: 1, name, decision: 'explicit-intended-change', reference: story.record.reference, parameters: story.record.parameters,
    sourceStory: { directory: storyDirectory, sha256: hash(story.bytes) }, originalComparison: story.record.comparison,
    originalExitCode: story.record.exitCode, capture: { reportHash: evidence.reportHash, screenshotHash: evidence.screenshotHash },
    judgment: 'Explicitly selected future comparison baseline; original mismatch/failure observations are unchanged. No additional test or human play evidence was generated.' };
  const pointerPath = acceptedPointer(name), pointerBefore = await readText(await safePath(project, pointerPath));
  if (pointerBefore !== null) {
    const { value: pointer } = await parseFile(project, pointerPath);
    if (pointer.schemaVersion !== 1 || pointer.name !== name || typeof pointer.directory !== 'string' || !/^[a-f0-9]{64}$/.test(pointer.sha256)) unavailable('The existing accepted pointer is malformed; preserve it for recovery');
  }
  const plan: InstallPlan = { project, version: metadata.version, changes: [] };
  for (const [source, target, expectedHash] of [[`${storyDirectory}/growth.json`, 'story.json', hash(story.bytes)], [`${evidence.directory}/report.json`, 'capture/report.json', evidence.reportHash], [`${evidence.directory}/screenshot.png`, 'capture/screenshot.png', evidence.screenshotHash]] as const) {
    const bytes = await readFile(await safePath(project, source)), encoded = bytes.toString('base64');
    if (hash(bytes) !== expectedHash) unavailable('Story evidence changed while acceptance was planned');
    plan.changes.push({ path: source, before: encoded, after: encoded, encoding: 'base64' }, { path: `${output}/${target}`, before: null, after: encoded, encoding: 'base64' });
  }
  const referenceFiles = [[`${reference.directory}/growth.json`, hash(reference.bytes)],
    ...reference.captures.flatMap(capture => [[`${capture.directory}/report.json`, capture.reportHash], [`${capture.directory}/screenshot.png`, capture.screenshotHash]]),
    ...(reference.record.parameters.botSource ? [[reference.record.parameters.botSource, reference.record.parameters.botSha256!]] : [])];
  for (const [path, expectedHash] of referenceFiles) {
    const bytes = await readFile(await safePath(project, path!)), encoded = bytes.toString('base64');
    if (hash(bytes) !== expectedHash) unavailable('Reference evidence changed while acceptance was planned');
    plan.changes.push({ path: path!, before: encoded, after: encoded, encoding: 'base64' });
  }
  plan.changes.push({ path: `${output}/accepted.json`, before: null, after: json(report).toString('utf8') },
    { path: pointerPath, before: pointerBefore, after: json({ schemaVersion: 1, name, directory: output, sha256: hash(json(report)), reference: story.record.reference }).toString('utf8') });
  if (!options.dryRun) await applyInstall(plan);
  return { project, output, plan, accepted: !options.dryRun, dryRun: !!options.dryRun, ...report };
}
