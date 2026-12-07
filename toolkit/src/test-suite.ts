import { access, lstat, stat, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { basename, delimiter, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { readConfig, readSettings } from './config.js';
import { StudioError } from './contract.js';
import { hash, readText, safePath } from './files.js';
import { runProcess } from './process.js';
import { npmPath } from './runtime.js';
import { findBrowser } from './capture.js';
import { writeNewDirectory } from './prototype.js';
import { hasGodotErrors } from './engine-verify.js';
import { inspectShellCommands } from './hooks/command-parser.js';
import { observeTestResult, type TestEngine, type TestExecution, type TestObservation, type WebRunner } from './test-results.js';

export interface SuiteOptions {
  dryRun?: boolean; timeoutMs?: number; executable?: string; platform?: string; os?: string; filter?: string; noBuild?: boolean;
}
interface Selection { command: string | null; source: string; os: string; reason: string | null }
interface Step { name: string; shell?: string; executable?: string; args?: string[]; runners?: WebRunner[];
  skipped?: string; buildBeforeBrowser?: boolean }
interface RecordedStep extends Step { ran: boolean; processExitCode: number | null; timedOut: boolean;
  reason: string | null; observation: TestObservation | null; stdoutLog: string | null; stderrLog: string | null }
const detail = (error: unknown) => error instanceof Error ? error.message : String(error);
const leaf = (word: string) => word.replaceAll('\\', '/').split('/').at(-1)!.toLowerCase().replace(/\.(exe|cmd|bat|mjs|cjs|js)$/, '');
const isMap = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const utf8 = (buffer: Buffer) => new TextDecoder('utf-8', { fatal: true }).decode(buffer);

/** Inspect only executable positions and named package scripts, at the source's three-expansion bound. */
export function identifyWebRunners(command: string, scripts: Record<string, string>) {
  const runners = new Set<WebRunner>(), visited: string[] = [], uncertainties = new Set<string>();
  function visit(text: string, depth: number) {
    const parsed = inspectShellCommands(text, process.platform === 'win32');
    for (const reason of parsed.unassessed) uncertainties.add(reason);
    for (const invocation of parsed.commands) {
      const words = invocation.words, name = leaf(words[0]?.value ?? '');
      if (words[0]?.dynamic) continue;
      let candidate = name;
      if (['node', 'npx'].includes(name)) candidate = leaf(words.find((w, i) => i > 0 && !w.value.startsWith('-'))?.value ?? '');
      if (['npm', 'pnpm', 'yarn', 'bun'].includes(name)) {
        let args = words.slice(1).map(w => w.value);
        if (args[0] === 'exec' || args[0] === 'x') { args = args.slice(1).filter(v => v !== '--'); candidate = leaf(args[0] ?? ''); }
        else {
          const script = ['run', 'run-script'].includes(args[0] ?? '') ? args[1] : ['t', 'tst'].includes(args[0] ?? '') ? 'test' : args[0];
          if (script && !script.startsWith('-') && !['install', 'ci', 'add', 'remove', 'update'].includes(script)) {
            visited.push(script);
            if (depth < 3 && scripts[script]) visit(scripts[script]!, depth + 1);
          }
        }
      }
      if (['vitest', 'jest', 'playwright'].includes(candidate)) runners.add(candidate as WebRunner);
    }
  }
  visit(command, 0);
  return { runners: [...runners], scripts: visited, uncertainties: [...uncertainties] };
}

async function executable(value: string | undefined, root: string, directory = false): Promise<string | null> {
  if (!value || /[\0\r\n]/.test(value)) return null;
  const candidates = /[/\\]/.test(value) || directory ? [resolve(root, value)]
    : (process.env.PATH ?? '').split(delimiter).flatMap(folder => process.platform === 'win32'
      ? ['', '.exe', '.cmd', '.bat'].map(ext => join(folder, value + ext)) : [join(folder, value)]);
  for (const candidate of candidates) {
    try {
      const candidateStat = await stat(candidate);
      if (directory ? !candidateStat.isDirectory() : !candidateStat.isFile()) continue;
      await access(candidate, directory ? constants.R_OK : constants.X_OK); return candidate;
    } catch (error) { if (!['ENOENT', 'ENOTDIR', 'EACCES'].includes((error as NodeJS.ErrnoException).code ?? '')) throw error; }
  }
  return null;
}

async function declaredResults(root: string, command: string): Promise<string | null> {
  const parsed = inspectShellCommands(command, process.platform === 'win32');
  const found: string[] = [];
  for (const item of parsed.commands) for (let i = 0; i < item.words.length; i++) {
    const word = item.words[i]!, value = word.value;
    if (!/^-testResults(?:=|$)/i.test(value)) continue;
    if (['echo', 'printf', 'write-output', 'write-host'].includes(leaf(item.words[0]?.value ?? ''))) continue;
    const target = value.includes('=') ? { value: value.slice(value.indexOf('=') + 1), dynamic: word.dynamic } : item.words[i + 1];
    if (!target || target.dynamic || item.uncertain || item.environment || item.directories.length || parsed.unassessed.length) {
      throw new StudioError('UNASSESSED_RESULTS_PATH', 'Unity result path is dynamic or its command directory/context is uncertain', 3);
    }
    const local = isAbsolute(target.value) ? relative(root, target.value).split(sep).join('/') : target.value.replace(/^\.\//, '');
    if (/^(?:\.game-studio|\.codex|\.agents|\.git)(?:\/|$)/.test(local)) {
      throw new StudioError('UNASSESSED_RESULTS_PATH', 'Unity results must be a declared project output outside integration state', 3);
    }
    await safePath(root, local); found.push(local);
  }
  if (found.length > 1) throw new StudioError('UNASSESSED_RESULTS_PATH', 'Multiple Unity result paths require separate suite invocations', 3);
  return found[0] ?? null;
}

/** Engine-suite mode reuses the generic shell executor and native process/evidence primitives. */
export async function runEngineSuite(project: string, output: string, selected: Selection,
  executeCommand: (command: string, cwd: string, timeoutMs: number) => Promise<TestExecution>, options: SuiteOptions = {}) {
  const { settings, warnings: settingWarnings } = await readSettings(project, ['engine.name', 'engine.test_root']);
  const engine = settings['engine.name']?.value as TestEngine | null;
  const timeoutMs = options.timeoutMs ?? (engine === 'Unreal' ? 1800000 : 900000);
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 1800000) throw new StudioError('INVALID_ARGUMENT', 'Timeout must be 100–1800000 milliseconds');
  const platform = options.platform ?? 'editmode', os = options.os ?? (process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'macos' : 'linux');
  if (!['editmode', 'playmode'].includes(platform)) throw new StudioError('INVALID_ARGUMENT', 'Suite platform must be editmode or playmode');
  if (!['windows', 'linux', 'macos'].includes(os)) throw new StudioError('INVALID_ARGUMENT', 'Suite OS must be windows, linux or macos');
  if (options.executable !== undefined && (!options.executable.trim() || /[\0\r\n]/.test(options.executable))) throw new StudioError('INVALID_ARGUMENT', 'Executable must be a nonempty single-line path/name');
  if (options.filter !== undefined && (!options.filter.trim() || /[\0\r\n]/.test(options.filter))) throw new StudioError('INVALID_ARGUMENT', 'Filter must be nonempty and single-line');
  await safePath(project, output);
  try { await lstat(await safePath(project, output)); throw new StudioError('FILE_CONFLICT', 'Test evidence requires a new output directory', 4); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  const config = await readConfig(await safePath(project, 'project.yaml'));
  const warnings = [...settingWarnings], prechecks: { name: string; present: boolean; reason?: string }[] = [];
  const preparation: Step[] = [], suites: Step[] = [];
  let reason: string | null = null, blockedRule: string | null = null;
  let editor: string | null = null, editorSource = 'unset', resultsPath: string | null = null;
  let browser: { path: string | null; source: string; reason: string | null } | null = null;
  const block = (id: string, message: string) => { blockedRule ??= id; reason ??= message; };
  const precheck = async (path: string) => {
    try { const ok = (await lstat(await safePath(project, path))).isFile(); prechecks.push({ name: path, present: ok }); return ok; }
    catch (error) { prechecks.push({ name: path, present: false, reason: detail(error) }); return false; }
  };
  const configured = selected.command !== null && selected.source !== 'engine table';
  const command = selected.command;
  if (!engine || !['Godot', 'Unity', 'Unreal', 'Web'].includes(engine)) block('runner-unavailable', 'Configure a supported game engine before using suite mode');
  if (selected.source.startsWith('project.yaml:commands.test.') && command === null) block('runner-unavailable', selected.reason!);
  if (engine && engine !== 'Web') {
    const engineConfig = isMap(config.engine) ? config.engine : {};
    const named = command ? inspectShellCommands(command, process.platform === 'win32').commands[0]?.words[0] : undefined;
    const first = named && !named.dynamic && (engine !== 'Godot' || /godot/.test(leaf(named.value))) ? named.value : undefined;
    for (const [value, source] of [[options.executable, '--executable'], [configured && engine !== 'Unreal' ? first : undefined, selected.source],
      [typeof engineConfig.path === 'string' ? engineConfig.path : undefined, 'project.yaml:engine.path'],
      [engine === 'Godot' ? 'godot' : engine === 'Unity' ? 'Unity' : undefined, 'PATH']] as const) {
      if (!value) continue;
      const resolved = await executable(value, project, engine === 'Unreal');
      if (resolved) { editor = resolved; editorSource = source; break; }
      if (source === '--executable') { block('runner-unavailable', `Explicit executable/root is unavailable: ${value}`); break; }
    }
  }
  if (engine === 'Godot') {
    if (!await precheck('addons/gdUnit4/bin/GdUnitCmdTool.gd')) block('godot:no-gdunit4', 'gdUnit4 is not installed at addons/gdUnit4; no test runner will start');
    if (!await precheck('project.godot')) block('runner-unavailable', 'Godot suite requires project.godot');
    preparation.push(editor ? { name: 'import', executable: editor, args: ['--headless', '--path', project, '--import'] }
      : { name: 'import', skipped: 'No resolved Godot editor for the required import' });
    if (configured) suites.push({ name: 'test', shell: command! });
    else if (editor) suites.push({ name: 'test', executable: editor, args: ['--headless', '-s', '-d', '--remote-debug', 'tcp://127.0.0.1:0',
      'res://addons/gdUnit4/bin/GdUnitCmdTool.gd', '-a', 'res://tests', '--ignoreHeadlessMode'] });
    else block('runner-unavailable', 'No Godot editor executable was found');
  } else if (engine === 'Unity') {
    let manifest: unknown;
    try { manifest = JSON.parse((await readText(await safePath(project, 'Packages/manifest.json'))) ?? 'null'); }
    catch { block('unity:no-test-framework', 'Unity Packages/manifest.json is unreadable or malformed'); }
    const present = isMap(manifest) && isMap(manifest.dependencies) && typeof manifest.dependencies['com.unity.test-framework'] === 'string';
    prechecks.push({ name: 'com.unity.test-framework', present });
    if (!present) block('unity:no-test-framework', 'Unity Test Framework must be present in Packages/manifest.json before launch');
    if (configured) {
      try { resultsPath = await declaredResults(project, command!); }
      catch (error) { block('unity:results-path-unassessed', detail(error)); }
      if (!resultsPath) block('unity:results-path-unassessed', 'The configured Unity suite must declare its literal -testResults XML output');
      suites.push({ name: 'test', shell: command! });
    } else if (editor) {
      resultsPath = `${output}/unity-${platform}.xml`;
      suites.push({ name: 'test', executable: editor, args: ['-batchmode', '-runTests', '-projectPath', project,
        '-testPlatform', platform === 'playmode' ? 'PlayMode' : 'EditMode', '-testResults', await safePath(project, resultsPath)] });
    } else block('runner-unavailable', 'No Unity editor executable was found');
    if (resultsPath) {
      try { const file = await lstat(await safePath(project, resultsPath)); if (!file.isFile()) block('unity:results-path-unassessed', 'Declared Unity results are not a regular file'); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') block('unity:results-path-unassessed', detail(error)); }
    }
  } else if (engine === 'Unreal') {
    const projects = (await readdir(project, { withFileTypes: true })).filter(file => file.isFile() && file.name.endsWith('.uproject')).map(file => file.name);
    const projectFile = projects.length === 1 ? projects[0]! : null;
    if (!projectFile) block('unreal:project-unassessed', 'Unreal requires exactly one known root .uproject; no project is selected by filename order');
    const name = projectFile ? basename(projectFile, '.uproject') : '', absolute = projectFile ? join(project, projectFile) : '';
    if (options.noBuild) preparation.push({ name: 'build', skipped: 'Explicit --no-build; current editor binaries were not rebuilt' });
    else if (!editor) preparation.push({ name: 'build', skipped: 'No UE root for the required editor build' });
    else {
      const binary = os === 'windows' ? 'Engine/Binaries/DotNET/UnrealBuildTool/UnrealBuildTool.exe' : `Engine/Build/BatchFiles/${os === 'macos' ? 'Mac' : 'Linux'}/Build.sh`;
      preparation.push({ name: 'build', executable: join(editor, binary), args: [`${name}Editor`, os === 'windows' ? 'Win64' : os === 'macos' ? 'Mac' : 'Linux', 'Development', `-Project=${absolute}`] });
    }
    if (configured) suites.push({ name: 'test', shell: command! });
    else if (os === 'macos') block('unreal:mac-unsourced', 'No sourced default Unreal test command on macOS; configure commands.test');
    else if (editor) suites.push({ name: 'test', executable: join(editor, os === 'windows' ? 'Engine/Binaries/Win64/UnrealEditor-Cmd.exe' : 'Engine/Binaries/Linux/UnrealEditor'),
      args: [absolute, `-ExecCmds=Automation RunTests ${options.filter ?? name}.; Quit`, '-unattended', '-nullrhi', '-stdout', '-FullStdOutLogOutput'] });
    else block('runner-unavailable', 'No UE root or configured automation command was found');
  } else if (engine === 'Web') {
    let scripts: Record<string, string> = {};
    try {
      const text = await readText(await safePath(project, 'package.json')), pkg: unknown = text === null ? null : JSON.parse(text);
      if (isMap(pkg) && isMap(pkg.scripts)) scripts = Object.fromEntries(Object.entries(pkg.scripts).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
    } catch (error) { block('web:no-test-script', `Cannot read package scripts: ${detail(error)}`); }
    const unit = identifyWebRunners(scripts['test:unit'] ?? '', scripts), e2e = identifyWebRunners(scripts['test:e2e'] ?? '', scripts);
    const dual = selected.source !== 'invocation:--command' && (command?.trim() === 'npm test' || selected.source === 'engine table')
      && unit.runners.includes('vitest') && e2e.runners.includes('playwright');
    if (dual) {
      const testRoot = typeof settings['engine.test_root']?.value === 'string' ? settings['engine.test_root'].value.replace(/\/$/, '') : 'tests';
      const filter = options.filter;
      if (filter && !filter.startsWith('@') && ![`${testRoot}/unit`, `${testRoot}/integration`].some(base => filter === base || filter.startsWith(`${base}/`))) {
        throw new StudioError('INVALID_ARGUMENT', `Web suite filter must be under ${testRoot}/unit or ${testRoot}/integration, or be an @tag`);
      }
      let npm: string | null = null;
      try { npm = await npmPath(); } catch (error) { block('runner-unavailable', detail(error)); }
      for (const name of ['unit', 'e2e']) {
        const skip = filter && (name === 'unit' ? filter.startsWith('@') || filter.startsWith(`${testRoot}/integration`) : filter.startsWith(`${testRoot}/unit`));
        suites.push({ name, executable: process.execPath, args: [npm ?? '', 'run', `test:${name}`, ...filter && !skip ? ['--', ...filter.startsWith('@') ? ['--grep', filter] : [filter]] : []],
          runners: [name === 'unit' ? 'vitest' : 'playwright'], ...(skip ? { skipped: 'Excluded by the explicit suite filter' } : {}),
          ...(name === 'e2e' ? { buildBeforeBrowser: /build(?:[: -]|$)/.test(scripts['test:e2e'] ?? '') } : {}) });
      }
      if (!suites.find(suite => suite.name === 'e2e')?.skipped) {
        try { browser = { path: await findBrowser(), source: 'installed browser discovery only; runner configuration selects the actual browser', reason: null }; }
        catch (error) { browser = { path: null, source: 'installed browser discovery', reason: detail(error) }; }
      }
    } else {
      if (options.filter) throw new StudioError('INVALID_ARGUMENT', 'Web filters require npm test with Vitest test:unit and Playwright test:e2e scripts');
      const inspected = identifyWebRunners(command ?? '', scripts);
      warnings.push(...inspected.uncertainties.map(message => `Runner discovery incomplete: ${message}`));
      if (inspected.scripts.includes('test') && (!scripts.test?.trim() || scripts.test.includes('no test specified'))) block('web:no-test-script', 'package.json has no usable test script (missing or npm placeholder)');
      if (!command) block('web:no-test-script', selected.reason ?? 'No configured Web test command');
      else suites.push({ name: 'test', shell: command, runners: inspected.runners });
    }
  }
  const plan = { ...selected, engine, kind: 'test', suite: true, project, output, timeoutMs, platform, os,
    editor, editorSource, prechecks, preparation, suites, browser, resultsPath, warnings,
    effects: ['Run the declared suite and required engine preparation; engines may write caches', 'Write new evidence and current result logs',
      ...(engine === 'Unity' && configured ? ['Preserve then clear only the declared project XML test output before this run'] : [])] };
  if (options.dryRun) return { ...plan, reason, rule: blockedRule, status: blockedRule ? 'not_assessed' : 'planned',
    exitCode: blockedRule ? 3 : 0, processExitCode: null, durationMs: 0, artifacts: undefined };
  const started = Date.now();
  const initial = await writeNewDirectory(project, output, { 'plan.json': Buffer.from(JSON.stringify(plan, null, 2) + '\n') }, false);
  const files = [...initial.files];
  const save = async (name: string, bytes: Buffer) => {
    const path = `${output}/${name}`; await writeFile(await safePath(project, path), bytes, { flag: 'wx' });
    files.push({ path, bytes: bytes.length, sha256: hash(bytes) });
  };
  const observations: RecordedStep[] = [], preparationResults: RecordedStep[] = [];
  let oldResults: { path: string; backup: string; sha256: string } | null = null;
  const run = async (step: Step, preparationStep = false): Promise<{ recorded: RecordedStep; execution: TestExecution }> => {
    let execution: TestExecution = { exitCode: 127, stdout: '', stderr: '' }, error: string | null = null;
    try { execution = step.shell ? await executeCommand(step.shell, project, timeoutMs)
      : await runProcess(step.executable!, step.args ?? [], { cwd: project, timeoutMs }); }
    catch (failure) { error = detail(failure); execution.stderr = error; }
    const prefix = preparationStep ? `pre-${step.name}` : step.name;
    await save(`${prefix}.stdout.log`, Buffer.from(execution.stdout)); await save(`${prefix}.stderr.log`, Buffer.from(execution.stderr));
    return { execution, recorded: { ...step, ran: !error, processExitCode: error ? null : execution.exitCode, timedOut: execution.exitCode === 124,
      reason: error, observation: null, stdoutLog: `${output}/${prefix}.stdout.log`, stderrLog: `${output}/${prefix}.stderr.log` } };
  };
  let preExit = 0;
  if (!blockedRule && engine) {
    for (const step of preparation) {
      if (step.skipped) {
        preparationResults.push({ ...step, ran: false, processExitCode: null, timedOut: false, reason: step.skipped, observation: null, stdoutLog: null, stderrLog: null });
        if (!(engine === 'Unreal' && options.noBuild)) { preExit = 3; reason ??= step.skipped; }
        continue;
      }
      const { execution, recorded } = await run(step, true); preparationResults.push(recorded);
      const failure = engine === 'Godot' && hasGodotErrors(`${execution.stdout}\n${execution.stderr}`);
      if (execution.exitCode !== 0 || failure) {
        preExit = [124, 130].includes(execution.exitCode) ? execution.exitCode : [126, 127, 9009].includes(execution.exitCode) ? 3 : 5;
        blockedRule = preExit === 124 ? 'timeout' : preExit === 130 ? 'interrupted' : `${engine.toLowerCase()}:${step.name}-failed`;
        reason = `${step.name} did not complete successfully; no tests ran against stale/unprepared engine state`; break;
      }
    }
    if (!blockedRule && resultsPath && configured) {
      try {
        const absolute = await safePath(project, resultsPath);
        let previous: Buffer | null = null;
        try { if (!(await lstat(absolute)).isFile()) throw new Error('Results output is not a regular file'); previous = await readFile(absolute); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
        if (previous !== null) {
          await save('previous-results.xml', previous);
          oldResults = { path: resultsPath, backup: `${output}/previous-results.xml`, sha256: hash(previous) };
          const current = await readFile(await safePath(project, resultsPath));
          if (hash(current) !== oldResults.sha256 || !(await lstat(await safePath(project, resultsPath))).isFile()) throw new Error('Declared results changed during preparation');
          await unlink(await safePath(project, resultsPath));
        }
      } catch (error) { block('unity:results-path-unassessed', `Could not safely prepare declared results: ${detail(error)}`); }
    }
    if (!blockedRule) for (const step of suites) {
      if (step.skipped) { observations.push({ ...step, ran: false, processExitCode: null, timedOut: false, reason: step.skipped, observation: null, stdoutLog: null, stderrLog: null }); continue; }
      const { execution, recorded } = await run(step);
      let unityXml: string | null = null;
      if (engine === 'Unity' && resultsPath) {
        try {
          const absolute = await safePath(project, resultsPath);
          if (!(await lstat(absolute)).isFile()) throw new Error('Current results are not a regular file');
          const bytes = await readFile(absolute);
          if (resultsPath.startsWith(`${output}/`)) files.push({ path: resultsPath, bytes: bytes.length, sha256: hash(bytes) });
          else await save('results.xml', bytes);
          unityXml = utf8(bytes);
        } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') warnings.push(`Current Unity XML could not be read: ${detail(error)}`); }
      }
      const actualCommand = step.shell ?? [step.executable, ...(step.args ?? [])].join(' ');
      const portZeroDebuggerExpected = engine === 'Godot' && /GdUnitCmdTool\.gd/.test(actualCommand) && /--remote-debug\s+["']?tcp:\/\/127\.0\.0\.1:0/.test(actualCommand);
      recorded.observation = observeTestResult(engine, execution, { runners: step.runners, unityXml, portZeroDebuggerExpected,
        importExitCode: preparationResults.find(item => item.name === 'import')?.processExitCode, e2e: step.name === 'e2e', buildBeforeBrowser: step.buildBeforeBrowser });
      observations.push(recorded);
      // A unit failure or timeout does not hide the independent browser half. Explicit interruption does stop more work.
      if (execution.exitCode === 130) break;
    }
  }
  for (const step of preparation) if (!preparationResults.some(item => item.name === step.name)) preparationResults.push({ ...step, ran: false,
    processExitCode: null, timedOut: false, reason: reason ?? 'Preparation was not reached', observation: null, stdoutLog: null, stderrLog: null });
  for (const step of suites) if (!observations.some(item => item.name === step.name)) observations.push({ ...step, ran: false,
    processExitCode: null, timedOut: false, reason: blockedRule ? reason : 'Interrupted before this suite', observation: null, stdoutLog: null, stderrLog: null });
  const rank = (code: number) => code === 130 ? 5 : code === 124 ? 4 : code === 5 ? 3 : code === 3 ? 2 : 0;
  const assessed = observations.flatMap(item => item.observation ? [item.observation] : []);
  const worst = [...assessed].sort((a, b) => rank(b.exitCode) - rank(a.exitCode))[0];
  let exitCode = blockedRule ? preExit || 3 : Math.max(0, preExit);
  if (worst && rank(worst.exitCode) > rank(exitCode)) exitCode = worst.exitCode;
  if (!assessed.length && !exitCode) exitCode = 3;
  if (!reason || rank(worst?.exitCode ?? 0) > rank(preExit)) reason = worst?.reason ?? reason;
  const processExitCode = observations.find(step => step.processExitCode !== null && step.processExitCode !== 0)?.processExitCode
    ?? (observations.some(step => step.ran) ? 0 : null);
  const known = assessed.filter(item => item.counts.total !== null);
  const counts = known.length === assessed.length && assessed.length ? {
    total: known.reduce((sum, item) => sum + item.counts.total!, 0),
    passed: known.every(item => item.counts.passed !== null) ? known.reduce((sum, item) => sum + item.counts.passed!, 0) : null,
    failed: known.every(item => item.counts.failed !== null) ? known.reduce((sum, item) => sum + item.counts.failed!, 0) : null,
    skipped: known.every(item => item.counts.skipped !== null) ? known.reduce((sum, item) => sum + item.counts.skipped!, 0) : null,
  } : { total: null, passed: null, failed: null, skipped: null };
  const report = { ...plan, reason, rule: blockedRule ?? worst?.rule ?? '-', preparation: preparationResults, suites: observations,
    counts, zeroTests: assessed.some(item => item.zeroTests === 'yes') ? 'yes' : assessed.length && assessed.every(item => item.zeroTests === 'no') ? 'no' : 'unknown',
    oldResults, exitCode, processExitCode, durationMs: Date.now() - started, status: exitCode === 0 ? 'ok' : exitCode === 3 ? 'not_assessed' : 'failed',
    warnings: [...warnings, ...assessed.flatMap(item => item.warnings)],
    judgment: 'Runner/process observations only. Counts are reported only when sourced; selected filters, skipped suites and preparation gaps limit coverage. Human play and release acceptance are not assessed.' };
  await save('report.json', Buffer.from(JSON.stringify(report, null, 2) + '\n'));
  return { ...report, artifacts: { project, directory: output, files } };
}
