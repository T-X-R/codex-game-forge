import { xmlTags } from './flakiness.js';
import { hasGodotErrors } from './engine-verify.js';

export type TestEngine = 'Godot' | 'Unity' | 'Unreal' | 'Web';
export type WebRunner = 'vitest' | 'jest' | 'playwright';
export interface TestExecution { exitCode: number; stdout: string; stderr: string }
export interface TestCounts { total: number | null; passed: number | null; failed: number | null; skipped: number | null }
export interface TestObservation {
  rule: string; reason: string; exitCode: number; zeroTests: 'yes' | 'no' | 'unknown'; zeroMarker: string | null;
  counts: TestCounts; failed: string[]; failedMore: number; evidence: string[]; warnings: string[];
  engineErrorDetected: boolean; completion: 'exit-contract' | 'counted' | 'not_assessed';
  browser: 'not_observed' | 'announced' | 'failed'; build: 'not_observed' | 'failed';
}
const emptyCounts = (): TestCounts => ({ total: null, passed: null, failed: null, skipped: null });
const clean = (text: string) => text.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replaceAll('\r', '');
const integer = (text: string | undefined): number | null => text !== undefined && /^\d+$/.test(text) && Number.isSafeInteger(Number(text)) ? Number(text) : null;
const numberBefore = (line: string | undefined, label: string) => integer(new RegExp(`(?:^|[^0-9])([0-9]+) ${label}\\b`).exec(line ?? '')?.[1]);

/** Source runner observations; a process exit alone never fabricates test counts. */
export function observeTestResult(engine: TestEngine, execution: TestExecution, options: {
  runners?: WebRunner[]; unityXml?: string | null; importExitCode?: number | null;
  portZeroDebuggerExpected?: boolean; e2e?: boolean; buildBeforeBrowser?: boolean;
} = {}): TestObservation {
  const output = clean(`${execution.stdout}\n${execution.stderr}`), lines = output.split('\n');
  const first = (pattern: RegExp) => lines.find(line => pattern.test(line));
  const observed: TestObservation = { rule: '-', reason: 'No runner exit-contract row fits', exitCode: 3,
    zeroTests: 'unknown', zeroMarker: null, counts: emptyCounts(), failed: [], failedMore: 0, evidence: [], warnings: [],
    engineErrorDetected: false, completion: 'not_assessed', browser: 'not_observed', build: 'not_observed' };
  const rule = (id: string, reason: string, code: number, completion: TestObservation['completion'] = 'not_assessed') => {
    observed.rule = id; observed.reason = reason; observed.exitCode = code; observed.completion = completion;
  };
  const failures = (values: string[]) => { observed.failed = values.slice(0, 10).map(line => line.trim()); observed.failedMore = Math.max(0, values.length - 10); };
  const zero = (marker: string | undefined, known = true) => { observed.zeroMarker = marker?.trim() ?? null; observed.zeroTests = marker ? 'yes' : known ? 'no' : 'unknown'; };
  const code = execution.exitCode;
  if (engine === 'Godot') {
    zero(first(/No test cases found/));
    observed.warnings.push('gdUnit4 test counts are not sourced by this exit contract; inspect its actual report for count/coverage.');
    observed.engineErrorDetected = hasGodotErrors(output, !!options.portZeroDebuggerExpected);
    switch (code) {
      case 0: rule(observed.zeroTests === 'yes' ? 'godot:0-zero' : 'godot:0', observed.zeroTests === 'yes'
        ? 'gdUnit4 found no test cases; exit zero is not a test pass' : 'gdUnit4 exited zero under its configured exit contract; test counts remain unknown', observed.zeroTests === 'yes' ? 3 : 0, observed.zeroTests === 'yes' ? 'not_assessed' : 'exit-contract'); break;
      case 101: rule('godot:101', observed.zeroTests === 'yes' ? 'gdUnit4 also reported no test cases; orphan exit is not a test pass' : 'gdUnit4 reports passing tests with leaked nodes/orphans; inspect its test report', observed.zeroTests === 'yes' ? 3 : 0, observed.zeroTests === 'yes' ? 'not_assessed' : 'exit-contract');
        observed.warnings.push('The gdUnit4 orphan warning is retained; a clean suite was not established.');
        if (first(/[Oo]rphan/)) observed.evidence.push(first(/[Oo]rphan/)!); break;
      case 100: rule('godot:100', 'A gdUnit4 test failed', 5); break;
      case 105: rule('godot:105', 'A gdUnit4 test script does not parse', 5); break;
      case 103: rule('godot:103', 'gdUnit4 refused headless execution; no test was assessed', 3); break;
      case 104: rule('godot:104', 'The selected Godot version is unsupported by this gdUnit4 contract', 3); break;
      case 1: rule(options.importExitCode === 0 ? 'godot:1' : 'godot:1-no-import', options.importExitCode === 0
        ? 'Godot could not load the test runner after import' : 'The test runner failed and a successful import was not established', 5);
        if (first(/Failed to load script/)) observed.evidence.push(first(/Failed to load script/)!); break;
      default: if (code !== 0) rule('-', `Unclassified Godot exit ${code}; verify the installed runner contract`, 3);
    }
    if (observed.engineErrorDetected) rule(observed.rule === '-' ? 'godot:engine-error' : observed.rule, 'Godot reported real engine/script errors; inspect the unchanged logs', 5);
  } else if (engine === 'Unity') {
    let xmlError: string | null = null;
    if (options.unityXml !== undefined && options.unityXml !== null) {
      try {
        const tags = xmlTags(options.unityXml), runs = tags.filter(tag => !tag.closing && tag.name === 'test-run');
        if (runs.length !== 1 || tags.find(tag => !tag.closing)?.name !== 'test-run') throw new Error('Expected one NUnit test-run root');
        const root = runs[0]!.attributes;
        for (const name of ['testcasecount', 'passed', 'failed', 'skipped']) if (root[name] !== undefined && integer(root[name]) === null) throw new Error(`Invalid NUnit ${name}`);
        observed.counts = { total: integer(root.testcasecount), passed: integer(root.passed), failed: integer(root.failed), skipped: integer(root.skipped) };
        const failedCases = tags.filter(tag => !tag.closing && tag.name === 'test-case' && tag.attributes.result === 'Failed');
        failures(failedCases.map(tag => tag.attributes.fullname || tag.attributes.name || '(unnamed failed test)'));
        const { total, passed, failed, skipped } = observed.counts;
        if (total !== null && (passed ?? 0) + (failed ?? 0) + (skipped ?? 0) > total) throw new Error('NUnit counts exceed testcasecount');
        zero(total === 0 ? 'testcasecount="0"' : total !== null && passed === 0 && failed === 0 ? 'No executed passing or failing tests' : undefined, total !== null);
      } catch (error) { xmlError = (error as Error).message; observed.counts = emptyCounts(); observed.zeroTests = 'unknown'; }
    }
    if (code === 0) {
      if (options.unityXml === null || options.unityXml === undefined) rule('unity:no-results', 'Unity exited zero but produced no current results file', 5);
      else if (xmlError) rule('unity:invalid-results', `Current NUnit XML cannot be validated: ${xmlError}`, 3);
      else if (observed.counts.total === null) rule('unity:no-count', 'NUnit test-run has no valid testcasecount', 3);
      else if ((observed.counts.failed ?? 0) > 0 || observed.failed.length) rule('unity:result-fail', 'NUnit records failed tests despite process exit zero', 5);
      else if (observed.zeroTests === 'yes') rule('unity:zero-tests', 'No executed tests were established by the current NUnit report', 3);
      else if ((observed.counts.passed ?? 0) > 0) rule('unity:0', 'Unity exited zero with current nonzero passing test counts', 0, 'counted');
      else rule('unity:no-count', 'NUnit has a discovery count but no executed passing-test count', 3);
    } else {
      const messages: Record<number, string> = { 1: 'Unity project compilation failed', 2: 'A Unity test failed', 3: 'Unity test execution failed', 4: 'Unity rejected the test platform' };
      rule(Object.hasOwn(messages, code) ? `unity:${code}` : 'unity:other', messages[code] ?? `Unity exited ${code}`, 5);
      if (xmlError) observed.warnings.push(`Results were also unreadable: ${xmlError}`);
    }
  } else if (engine === 'Unreal') {
    const success = lines.filter(line => /Result=\{Success\}/.test(line)), failed = lines.filter(line => /Result=\{Fail\}/.test(line));
    observed.counts = { total: success.length + failed.length, passed: success.length, failed: failed.length, skipped: null };
    zero(first(/No automation tests matched/), success.length + failed.length > 0); failures(failed);
    if (failed.length) rule('unreal:result-fail', 'Unreal recorded Result={Fail}', 5);
    else if (observed.zeroTests === 'yes') rule('unreal:no-tests-matched', 'No automation tests matched; exit 255 alone is not a failed-test count', 3);
    else if (code === 0 && success.length) rule('unreal:pass', 'Unreal exited zero with Result={Success} records', 0, 'counted');
    else if (code !== 0) rule('unreal:other-nonzero', `Unreal exited ${code} without a test failure or zero-match marker; execution did not complete`, 5);
    else rule('-', 'Unreal exited zero without any observed automation results', 3);
  } else {
    const runners = options.runners ?? [];
    if (!runners.length) rule(code === 0 ? 'web:0' : 'web:nonzero', code === 0
      ? 'Unknown Web runner exited zero; zero tests and suite completeness cannot be assessed' : `Unknown Web runner exited ${code}`, code === 0 ? 3 : 5);
    else {
      let passed = 0, failed = 0, skipped = 0, totals = 0, summaries = 0, failedSuites = 0;
      const failingLines = new Set<string>(); let marker: string | undefined;
      for (const runner of runners) {
        let p: number | null = null, f: number | null = null, s: number | null = null, total: number | null = null;
        if (runner === 'vitest' || runner === 'jest') {
          const summary = first(runner === 'vitest' ? /^\s*Tests\s+[0-9]/ : /^Tests:\s/);
          if (summary) { p = numberBefore(summary, 'passed'); f = numberBefore(summary, 'failed'); s = numberBefore(summary, 'skipped');
            total = runner === 'jest' ? numberBefore(summary, 'total') : integer(/\((\d+)\)/.exec(summary)?.[1]); }
          marker ||= first(runner === 'vitest' ? /No test files found/ : /^No tests found, exiting with code/);
          for (const line of lines.filter(line => (runner === 'vitest' ? /^\s*FAIL\s/ : /^\s*● /).test(line))) failingLines.add(line);
          if (runner === 'jest') failedSuites += numberBefore(first(/^Test Suites:\s/), 'failed') ?? 0;
        } else {
          p = numberBefore(first(/^\s*\d+ passed/), 'passed'); f = numberBefore(first(/^\s*\d+ failed/), 'failed'); s = numberBefore(first(/^\s*\d+ skipped/), 'skipped');
          marker ||= first(options.e2e ? /No tests found/ : /^Error: No tests found/);
          for (const line of lines.filter(line => /^\s*\d+\) /.test(line))) failingLines.add(line);
          const browserError = first(/browserType\.launch|Executable doesn.t exist|Failed to launch/);
          if (browserError) { observed.browser = 'failed'; observed.evidence.push(browserError); }
          else if (first(/^Running \d+ tests? using/)) observed.browser = 'announced';
          const buildError = first(/error TS[0-9]+|error during build|Build failed|build:single failed/);
          if (code !== 0 && observed.browser !== 'announced' && !marker && (buildError || options.buildBeforeBrowser)) {
            observed.build = 'failed'; if (buildError) observed.evidence.push(buildError);
          }
        }
        if (p !== null || f !== null || s !== null || total !== null) { summaries++; passed += p ?? 0; failed += f ?? 0; skipped += s ?? 0; totals += total ?? (p ?? 0) + (f ?? 0) + (s ?? 0); }
      }
      if (summaries) observed.counts = { total: totals, passed, failed, skipped };
      zero(marker ?? (summaries && passed === 0 && failed === 0 ? 'No executed passing or failing tests in the observed summaries' : undefined), summaries === runners.length);
      failures([...failingLines]);
      if (observed.browser === 'failed') rule('web:no-browser', 'The browser did not start; browser tests were not assessed', 3);
      else if (observed.build === 'failed') rule('web:build-failed', 'The browser test preparation/build failed before browser tests started', 5);
      else if (failed || failedSuites || failingLines.size) rule('web:failed', 'Web runner output records failed tests or test suites', 5);
      else if (observed.zeroTests === 'yes') rule('web:zero-tests', 'A selected runner found no executed tests; this is not a pass', 3);
      else if (code !== 0) rule('web:nonzero', `Web test command exited ${code} without a recognized failure/zero marker`, 5);
      else if (summaries !== runners.length || !passed) rule('web:0', 'Exit zero without complete nonzero summaries for every identified runner', 3);
      else rule('web:pass', `Exit zero with ${passed} observed passing tests`, 0, 'counted');
    }
  }
  if ([126, 127, 9009].includes(code)) rule('runner-unavailable', 'A required test executable could not be started', 3);
  if (code === 124) rule('timeout', 'Test execution exceeded its configured time limit', 124);
  if (code === 130) rule('interrupted', 'Test execution was interrupted', 130);
  return observed;
}
