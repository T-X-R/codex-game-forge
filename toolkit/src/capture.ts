import { access, mkdtemp, readFile, rm, mkdir, writeFile, readdir, stat } from 'node:fs/promises';
import { constants } from 'node:fs';
import { delimiter, dirname, join, resolve, relative, isAbsolute, sep } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { StudioError } from './contract.js';
import { safePath } from './files.js';
import { exists } from './project.js';
import { resourcePath } from './resources.js';
import { writeNewDirectory } from './prototype.js';
import { readImportFiles } from './prototype-import.js';
import { runProcess } from './process.js';

async function executable(path: string) {
  try { await access(path, constants.X_OK); return (await stat(path)).isFile(); }
  catch (error) { if (['ENOENT', 'EACCES', 'ENOTDIR'].includes((error as NodeJS.ErrnoException).code ?? '')) return false; throw error; }
}

export async function findHeadlessShell(): Promise<string | null> {
  const names = process.platform === 'win32' ? ['chrome-headless-shell.exe', 'chrome-headless-shell'] : ['chrome-headless-shell'];
  const candidates = (process.env.PATH ?? '').split(delimiter).flatMap(path => names.map(name => join(path, name)));
  const stores = process.env.PLAYWRIGHT_BROWSERS_PATH ? [process.env.PLAYWRIGHT_BROWSERS_PATH] : [
    join(homedir(), '.cache/ms-playwright'), join(homedir(), 'Library/Caches/ms-playwright'),
    ...(process.env.LOCALAPPDATA ? [join(process.env.LOCALAPPDATA, 'ms-playwright')] : []),
  ];
  for (const store of stores) {
    let versions: string[];
    try { versions = (await readdir(store)).filter(name => name.startsWith('chromium_headless_shell-')).sort((a, b) => b.localeCompare(a, 'en', { numeric: true })); }
    catch (error) { if (['ENOENT', 'EACCES', 'ENOTDIR'].includes((error as NodeJS.ErrnoException).code ?? '')) continue; throw error; }
    for (const version of versions) {
      for (const platform of ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell-mac-x64', 'chrome-headless-shell-linux64', 'chrome-headless-shell-win64']) {
        candidates.push(...names.map(name => join(store, version, platform, name)));
      }
    }
  }
  for (const candidate of candidates) if (await executable(candidate)) return resolve(candidate);
  return null;
}

export async function findBrowser(explicit = process.env.GAME_STUDIO_BROWSER): Promise<string> {
  const names = (name: string) => process.platform === 'win32' && !name.toLowerCase().endsWith('.exe') ? [name, `${name}.exe`] : [name];
  const candidates = explicit ? /[/\\]/.test(explicit) ? [resolve(explicit)]
    : (process.env.PATH ?? '').split(delimiter).flatMap(path => names(explicit).map(name => join(path, name))) : [
    ...(process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium'] : []),
    ...['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].flatMap(key => process.env[key] ? [join(process.env[key]!, 'Google/Chrome/Application/chrome.exe'), join(process.env[key]!, 'Microsoft/Edge/Application/msedge.exe')] : []),
    ...(process.env.PATH ?? '').split(delimiter).flatMap(path => ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'microsoft-edge', 'msedge', 'chrome-headless-shell'].flatMap(names).map(name => join(path, name))),
  ];
  for (const candidate of candidates) if (await executable(candidate)) return resolve(candidate);
  if (!explicit) { const shell = await findHeadlessShell(); if (shell) return shell; }
  throw new StudioError('DEPENDENCY_MISSING', 'Configure --browser or GAME_STUDIO_BROWSER with an installed Chromium-family executable', 3);
}

export function parseConsole(stderr: string) {
  const consoleLines = stderr.split('\n').filter(line => /:CONSOLE[:(]/.test(line))
    .map(line => line.replace(/^[^\]]*\]\s*"/, '').replace(/", source: .*$/, ''));
  return { console: consoleLines, rows: consoleLines.filter(line => line.startsWith('RUN|')).map(line => line.slice(4).split('|')),
    uncaught: consoleLines.filter(line => line.startsWith('Uncaught')) };
}

export async function capturePrototype(project: string, folder: string, output: string,
  options: { browser?: string; log?: string; seed?: number; timeoutMs?: number; hookless?: boolean; dryRun?: boolean; stopSteps?: number; quietFromStep?: number; traceFromStep?: number; browserArgs?: string[]; bot?: 'end' | 'lose'; botSource?: string; press?: string; capSeconds?: number; audioSeconds?: number; profile?: string; size?: string; cold?: boolean; previous?: string } = {}) {
  if (options.bot !== undefined && !['end', 'lose'].includes(options.bot) || options.bot && options.log !== undefined || options.botSource !== undefined && !options.bot) throw new StudioError('INVALID_ARGUMENT', 'Use either log or bot end/lose; botSource requires bot');
  const browser = await findBrowser(options.browser);
  const seed = options.seed ?? 1;
  const timeoutMs = options.timeoutMs ?? 60_000;
  if (!Number.isSafeInteger(seed) || seed < 1 || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > 600_000) {
    throw new StudioError('INVALID_ARGUMENT', 'Seed must be a positive integer; timeout must be 1000–600000 ms');
  }
  if (options.stopSteps !== undefined && (!Number.isSafeInteger(options.stopSteps) || options.stopSteps < 1)) throw new StudioError('INVALID_ARGUMENT', 'stopSteps must be a positive integer');
  for (const [key, value] of Object.entries({ quietFromStep: options.quietFromStep, traceFromStep: options.traceFromStep })) {
    if (value !== undefined && (!Number.isSafeInteger(value) || value < 0)) throw new StudioError('INVALID_ARGUMENT', `${key} must be a nonnegative integer`);
  }
  if (options.press !== undefined && (options.quietFromStep === undefined || !/^([A-Za-z0-9]+|click:[0-9]+,[0-9]+|click:text=\S+)$/.test(options.press))) throw new StudioError('INVALID_ARGUMENT', 'press requires quietFromStep and one key or click token');
  if (options.capSeconds !== undefined && (!Number.isFinite(options.capSeconds) || options.capSeconds <= 0)) throw new StudioError('INVALID_ARGUMENT', 'capSeconds must be a positive finite number');
  const requestedAudio = options.audioSeconds ?? 0, audioSeconds = Math.min(120, requestedAudio);
  if (!Number.isSafeInteger(requestedAudio) || requestedAudio < 0) throw new StudioError('INVALID_ARGUMENT', 'audioSeconds must be a nonnegative integer');
  if (options.previous !== undefined && !options.cold) throw new StudioError('INVALID_ARGUMENT', 'previous screenshot requires cold mode');
  const size = options.size ?? '1280x720', dimensions = /^(\d+)x(\d+)$/.exec(size);
  if (!dimensions || dimensions.slice(1).some(value => !Number.isSafeInteger(Number(value)) || Number(value) < 1 || Number(value) > 16384)) throw new StudioError('INVALID_ARGUMENT', 'size must have 1–16384 pixels per axis');
  const source = await safePath(project, folder);
  const destination = await safePath(project, output);
  if (await exists(destination)) throw new StudioError('FILE_CONFLICT', 'Capture output must be a new evidence directory', 4);
  const keptProfile = options.profile !== undefined ? await safePath(project, options.profile) : null;
  const contains = (parent: string, child: string) => { const path = relative(parent, child); return !path || (!isAbsolute(path) && path.split(sep)[0] !== '..'); };
  if (keptProfile && [source, destination].some(path => contains(keptProfile, path) || contains(path, keptProfile))) throw new StudioError('INVALID_ARGUMENT', 'Kept profile must be separate from game source and capture evidence');
  if (keptProfile && await exists(keptProfile) && !(await stat(keptProfile)).isDirectory()) throw new StudioError('INVALID_ARGUMENT', 'Kept profile must be a directory');
  const previousPath = options.previous !== undefined ? await safePath(project, options.previous) : null;
  const details = { seed, log: options.bot ? null : options.log ?? 'wait:1', bot: options.bot ?? null,
    botSource: options.botSource ?? (options.bot ? `${folder}/bot.js` : null), hookless: !!options.hookless,
    stopSteps: options.stopSteps ?? null, quietFromStep: options.quietFromStep ?? null, traceFromStep: options.traceFromStep ?? null,
    press: options.press ?? null, capSeconds: options.capSeconds ?? 600, requestedAudioSeconds: requestedAudio, audioSeconds,
    profile: options.profile ?? null, size, cold: !!options.cold, previous: options.previous ?? null };
  const warnings = [...(keptProfile ? ['Explicit project-local browser profile is reused; observed saved rows alone do not prove persistence across visits.'] : []),
    ...(requestedAudio > 120 ? ['Offline audio is limited to 120 seconds by the replay driver.'] : [])];
  if (options.dryRun) return { exitCode: 0, project, source, output, browser, ...details, warnings, temporaryGameCopy: true };
  const previous = previousPath && await exists(previousPath) ? await readFile(previousPath) : null;
  const files = await readImportFiles(source);
  if (!files['index.html']) throw new StudioError('DEPENDENCY_MISSING', 'Capture requires index.html', 3);
  const driver = await readFile(await resourcePath('studio/scripts/one-shot-driver.js'), 'utf8');
  const html = files['index.html']!.toString('utf8');
  if (/importmap/i.test(html)) throw new StudioError('ASSESSMENT_UNAVAILABLE', 'Served module/import-map games cannot be replayed from this file-page runner', 3);
  if (!/<script\b/i.test(html)) throw new StudioError('ASSESSMENT_UNAVAILABLE', 'Replay requires a script-bearing HTML game', 3);
  let botScript = '';
  if (options.bot) {
    const botPath = options.botSource ?? `${folder}/bot.js`;
    if (!botPath.endsWith('.js')) throw new StudioError('INVALID_ARGUMENT', 'botSource must be a project JavaScript file');
    if (Object.hasOwn(files, '__studio_check_bot.js')) throw new StudioError('FILE_CONFLICT', 'Temporary bot name collides with a game file', 4);
    try { files['__studio_check_bot.js'] = await readFile(await safePath(project, botPath)); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw new StudioError('ASSESSMENT_UNAVAILABLE', `No bot.js source: ${botPath}`, 3); throw error; }
    botScript = '<script src="__studio_check_bot.js"></script>\n';
  }
  files['index.html'] = Buffer.from(html.replace(/<script\b/i, () => `<script>\n${driver}\n</script>\n${botScript}<script`));
  const temporary = await mkdtemp(join(tmpdir(), 'game-studio-capture-'));
  try {
    const profile = keptProfile ?? join(temporary, 'profile');
    await mkdir(profile, { recursive: true });
    for (const [path, content] of Object.entries(files)) {
      if (path.startsWith('evidence/')) continue;
      const target = join(temporary, 'game', path);
      await mkdir(dirname(target), { recursive: true }); await writeFile(target, content);
    }
    const page = pathToFileURL(join(temporary, 'game/index.html'));
    page.search = new URLSearchParams({ manual: '1', seed: String(seed), ...(options.bot ? { bot: options.bot } : { log: options.log ?? 'wait:1' }),
      limit: String(Math.max(1000, timeoutMs - 5000)), render: 'cheap',
      ...(options.press !== undefined ? { press: options.press } : {}), ...(options.capSeconds !== undefined ? { cap: String(options.capSeconds) } : {}), ...(audioSeconds > 0 ? { audio: String(audioSeconds) } : {}), ...(options.quietFromStep !== undefined ? { quiet: String(options.quietFromStep) } : {}), ...(options.traceFromStep !== undefined ? { trace: String(options.traceFromStep) } : {}), ...(options.stopSteps !== undefined ? { stop: String(options.stopSteps) } : {}), ...(options.hookless ? { hookless: '1' } : {}) }).toString();
    const screenshot = join(temporary, 'screenshot.png');
    const execution = await runProcess(browser, [...(options.browserArgs ?? []), '--headless=new', `--user-data-dir=${profile}`, '--no-first-run',
      '--no-default-browser-check', '--hide-scrollbars', '--enable-logging=stderr', '--v=0', '--use-gl=angle', '--use-angle=swiftshader-webgl',
      '--enable-unsafe-swiftshader', `--window-size=${dimensions[1]},${dimensions[2]}`, `--virtual-time-budget=${audioSeconds > 0 ? 60000 : 500}`, `--screenshot=${screenshot}`, page.href], { timeoutMs });
    const observations = parseConsole(execution.stderr);
    const png = await exists(screenshot) ? await readFile(screenshot) : null;
    const notAssessed = observations.rows.filter(row => row[0] === 'not_assessed').map(row => row.slice(1).join(' | '));
    const complete = notAssessed.length === 0 && observations.rows.some(row => row[0] === 'done' && ['stop', 'log finished'].includes(row[3]!));
    const failed = observations.uncaught.length > 0 || observations.rows.some(row => ['crash', 'error', 'nonfinite', 'badinput', 'botfail'].includes(row[0]!) || row[0] === 'uncaught' && Number(row[1]) > 0);
    const exitCode = [124, 130].includes(execution.exitCode) ? execution.exitCode : failed ? 5 : !png || !complete || execution.exitCode !== 0 ? 3 : 0;
    const coldAssessed = !!png && execution.exitCode === 0 && notAssessed.length === 0 && observations.rows.some(row => row[0] === 'done');
    const coldObservation = options.cold ? {
      changed: !coldAssessed ? 'not_assessed' : !previous ? 'first' : previous.equals(png!) ? 'no' : 'yes',
      stoppedWorking: !coldAssessed ? null : failed,
      reason: coldAssessed ? null : notAssessed.join('; ') || 'Replay or screenshot unavailable',
    } : null;
    const coldRows = coldObservation ? [
      ...(png ? [['shot', `${output}/screenshot.png`]] : []),
      ...(coldObservation.changed === 'not_assessed' ? [['not_assessed', coldObservation.reason!]] : [['changed', coldObservation.changed], ['stopped_working', coldObservation.stoppedWorking ? 'yes' : 'no']]),
    ] : [];
    const report = { exitCode, browser, ...details, source: folder, warnings, coldObservation,
      browserExitCode: execution.exitCode, replayComplete: complete, notAssessed,
      ...(options.cold ? { console: [] as string[], rows: coldRows, uncaught: [] as string[] } : observations),
      judgment: options.cold ? 'Cold-player screenshot observations only; internal state, traces and console details are not disclosed.' : 'Recorded replay evidence; design quality and human play acceptance are not assessed.' };
    const evidence: Record<string, Buffer> = { 'report.json': Buffer.from(`${JSON.stringify(report, null, 2)}\n`) };
    // Cold mode intentionally withholds the raw state-bearing console rather than merely hiding it in the terminal.
    if (!options.cold) evidence['browser.log'] = Buffer.from(execution.stderr);
    if (png) evidence['screenshot.png'] = png;
    const artifacts = await writeNewDirectory(project, output, evidence, false);
    return { ...report, artifacts };
  } finally { await rm(temporary, { recursive: true, force: true }); }
}
