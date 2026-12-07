import { spawn } from 'node:child_process';
import { readFile, realpath, lstat } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { readSettings } from '../config.js';
import { resolveEngineRow } from '../engine.js';
import { safePath } from '../files.js';
import type { HookHandler } from './dispatch.js';
import type { HookInput } from './input.js';
import type { HookFeedback } from './output.js';
import { inspectShellCommands, type ShellCommand, type ShellWord } from './command-parser.js';
export { inspectShellCommands } from './command-parser.js';

const gitValueOptions = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--super-prefix', '--config-env', '--attr-source']);
const commitValueOptions = new Set(['--message', '--file', '--reuse-message', '--reedit-message', '--fixup', '--squash', '--author', '--date', '--template', '--cleanup', '--trailer', '--pathspec-from-file']);
const codeExtension = /\.(gd|cs|cpp|cc|hpp|h|c|py|js|ts|rs|java|kt|lua)$/i;
const sourceExtension = /\.(gd|cs|cpp|cc|hpp|h|c|py|js|ts|rs|java|kt|lua|gdshader|shader|hlsl)$/i;
const dataFile = /^(assets|Assets|Content)\/(.*\/)?[Dd]ata\/.*\.[Jj][Ss][Oo][Nn]$/s;
const excludedGdd = /^(game-concept|systems-index|game-pillars|gdd-cross-review-.*|gameplay-tags|fixture-swap-ledger|entity-registry|sound-bible)\.md$/;
const utf8 = (bytes: Uint8Array) => new TextDecoder('utf-8', { fatal: true }).decode(bytes);
const executable = (word: string) => word.replaceAll('\\', '/').split('/').at(-1)!.toLowerCase().replace(/\.(exe|sh)$/, '');
const detail = (error: unknown) => error instanceof Error ? error.message : String(error);

/** Only callers' fixed, read-only Git verbs reach this process. Proposed shell text is never executed. */
async function gitRead(cwd: string, args: string[], input: string | undefined, deadline: number): Promise<Buffer> {
  if (Date.now() >= deadline) throw new Error('Command observation time budget exhausted');
  return new Promise((accept, reject) => {
    const child = spawn('git', ['-c', 'core.quotePath=false', '-c', 'core.fsmonitor=false', ...args], { cwd, shell: false, windowsHide: true,
      env: { ...process.env, GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0' }, stdio: ['pipe', 'pipe', 'pipe'] });
    const chunks: Buffer[] = []; let size = 0, stderr = '', failure: Error | undefined;
    const timer = setTimeout(() => { failure = new Error('Read-only Git observation timed out'); child.kill(); }, Math.min(5000, Math.max(1, deadline - Date.now())));
    child.stdout.on('data', (bytes: Buffer) => { size += bytes.length; if (size > 32 * 1024 * 1024) {
      failure = new Error('Git observation exceeds the 32 MiB limit'); child.kill();
    } else chunks.push(bytes); });
    child.stderr.on('data', (bytes: Buffer) => { if (stderr.length < 2000) stderr += bytes.toString(); });
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('close', code => { clearTimeout(timer); if (failure || code !== 0) reject(failure ?? new Error(`git ${args[0]} failed (${code}): ${stderr.trim()}`)); else accept(Buffer.concat(chunks)); });
    child.stdin.on('error', () => {}); child.stdin.end(input);
  });
}
interface GitInvocation { verb: string; args: ShellWord[]; directories: ShellWord[]; uncertain: boolean }
function invocation(command: ShellCommand): GitInvocation | undefined {
  if (executable(command.words[0]?.value ?? '') !== 'git') return;
  let i = 1, uncertain = command.uncertain || command.environment;
  const directories = [...command.directories];
  while (command.words[i]?.value.startsWith('-')) {
    const flag = command.words[i++]!;
    if (flag.dynamic) uncertain = true;
    if (flag.value === '--') break;
    if (gitValueOptions.has(flag.value)) {
      const value = command.words[i++];
      if (!value) { uncertain = true; break; }
      if (flag.value === '-C') directories.push(value);
      else if (flag.value !== '-c') uncertain = true;
      // Config may alter aliases, index selection, or filters: never execute supplied config.
      if (flag.value === '-c' && /^(core\.(worktree|bare)|extensions\.|alias\.|include|filter\.)/i.test(value.value)) uncertain = true;
    } else if (/^--(git-dir|work-tree|namespace|super-prefix|config-env|attr-source)=/.test(flag.value)) uncertain = true;
    else if (flag.value.startsWith('-C') && flag.value.length > 2) directories.push({ value: flag.value.slice(2), dynamic: flag.dynamic });
  }
  const verb = command.words[i];
  if (!verb || verb.dynamic) return;
  return { verb: verb.value, args: command.words.slice(i + 1), directories, uncertain };
}
interface CommitSelection { specs: string[]; working: boolean; only: boolean; uncertain: boolean }
function selection(args: ShellWord[]): CommitSelection {
  const specs: string[] = []; let rest = false, index = false, working = false, uncertain = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!, value = arg.value;
    if (rest || !value.startsWith('-') || value === '-') {
      specs.push(arg.dynamic ? ':/' : value); uncertain ||= arg.dynamic; continue;
    }
    if (value === '--') { rest = true; continue; }
    if (value.startsWith('--')) {
      if (value === '--all') { working = true; index = true; }
      if (['--include', '--patch', '--interactive'].includes(value)) index = true;
      if (['--patch', '--interactive'].includes(value)) { working = true; uncertain = true; }
      if (value.startsWith('--pathspec-from-file')) { specs.push(':/'); index = true; uncertain = true; }
      if (commitValueOptions.has(value)) i++;
    } else for (let k = 1; k < value.length; k++) {
      const letter = value[k]!;
      if ('mFCct'.includes(letter)) { if (k === value.length - 1) i++; break; }
      if ('uS'.includes(letter)) break;
      if (letter === 'a') { working = true; index = true; }
      if ('ip'.includes(letter)) index = true;
      if (letter === 'p') { working = true; uncertain = true; }
    }
  }
  return { specs, working, only: specs.length > 0 && !index, uncertain };
}
function addSelection(args: ShellWord[]) {
  const specs: string[] = []; let rest = false, update = false, all = false, force = false, dry = false, uncertain = false;
  for (const arg of args) {
    const value = arg.value;
    if (rest || !value.startsWith('-') || value === '-') { specs.push(arg.dynamic ? ':/' : value); uncertain ||= arg.dynamic; }
    else if (value === '--') rest = true;
    else if (value.startsWith('--')) {
      all ||= ['--all', '--no-ignore-removal'].includes(value); update ||= value === '--update'; force ||= value === '--force'; dry ||= value === '--dry-run';
      if (value.startsWith('--pathspec-from-file')) { specs.push(':/'); uncertain = true; }
      if (['--patch', '--interactive'].includes(value)) { all = true; uncertain = true; }
    } else { all ||= value.includes('A'); update ||= value.includes('u'); force ||= value.includes('f'); dry ||= value.includes('n'); if (/[pi]/.test(value)) { all = true; uncertain = true; } }
  }
  if (!specs.length && (all || update)) specs.push(':/');
  return { specs, untracked: all || !update, force, dry, uncertain };
}
function releaseAction(command: ShellCommand, call?: GitInvocation): string | undefined {
  const args = (call?.args ?? command.words.slice(1)).map(word => word.value);
  if (call?.verb === 'tag') {
    const readOnly = args.some(arg => /^(-l|--list|-v|--verify|-n[0-9]*|--contains|--no-contains|--points-at|--merged|--no-merged|--sort(?:=.*)?|--format(?:=.*)?|--column|--no-column)$/.test(arg));
    if (args.length && !readOnly) return 'git tag';
  }
  if (call?.verb === 'merge' && !args.some(arg => ['--abort', '--quit'].includes(arg))) return 'git merge';
  const name = executable(command.words[0]?.value ?? '');
  if (name === 'gh' && args[0] === 'release' && ['create', 'upload', 'edit', 'delete'].includes(args[1] ?? '')) return 'gh release';
  if (name === 'butler' && args[0] === 'push') return 'butler push';
  if (name === 'steamcmd' && args.includes('+run_app_build')) return 'steamcmd +run_app_build';
}
function protectedDestination(args: ShellWord[]) {
  return args.map(arg => arg.value).map(value => value.includes(':') ? value.slice(value.lastIndexOf(':') + 1) : value)
    .map(value => value.replace(/^\+/, '').replace(/^refs\/heads\//, '')).find(value => /^(main|master|release\/[^:]+)$/.test(value));
}

/** Observe a pending command; no commit, push, release, build, or test is performed here. */
export async function checkCommandGuards(input: HookInput, project: string): Promise<HookFeedback> {
  if (input.event !== 'PreToolUse' || input.toolName !== 'Bash' || !input.command) return {};
  const deadline = Date.now() + 10_000;
  const git = (cwd: string, args: string[], input?: string) => gitRead(cwd, args, input, deadline);
  const paths = async (cwd: string, args: string[]) => utf8(await git(cwd, args)).split('\0').filter(Boolean);
  const parsed = inspectShellCommands(input.command);
  const warnings = parsed.unassessed.map(reason => `NOT_ASSESSED: ${reason}.`), denied: string[] = [];
  const calls = parsed.commands.map(command => ({ command, call: invocation(command) }));
  if (!calls.some(({ command, call }) => call && ['commit', 'push', 'tag', 'merge'].includes(call.verb) || releaseAction(command, call))) {
    return warnings.length ? { warning: warnings.join('\n'), context: warnings.join('\n') } : {};
  }
  const actions = [...new Set(calls.map(({ command, call }) => releaseAction(command, call)).filter(Boolean))];
  if (actions.length) warnings.push(`This command runs ${actions.join(', ')}. Tagging, merging and deploying require authorization for this step; reuse existing user authorization. This reminder grants no permission.`);
  let top: string, prefix: string;
  try {
    top = await realpath(utf8(await git(project, ['rev-parse', '--show-toplevel'])).trim());
    prefix = relative(top, project).split(sep).join('/'); if (prefix) prefix += '/';
  } catch (error) {
    warnings.push(`NOT_ASSESSED: Git repository could not be read: ${detail(error)}`);
    return { warning: warnings.join('\n'), context: warnings.join('\n') };
  }
  const pending = new Set<string>(), selected = new Map<string, 'index' | 'working'>();
  const scoped = (path: string) => path.startsWith(prefix) ? path.slice(prefix.length) : null;
  let commitCount = 0;
  for (const { call } of calls) {
    if (!call || !['add', 'stage', 'commit', 'push'].includes(call.verb)) continue;
    let cwd = input.cwd, uncertain = call.uncertain;
    for (const directory of call.directories) {
      if (directory.dynamic || directory.value.startsWith('~')) uncertain = true;
      else cwd = resolve(cwd, directory.value);
    }
    try {
      if (uncertain) { warnings.push(`NOT_ASSESSED: git ${call.verb} runtime context is uncertain; observations use the installed project's current state.`); cwd = project; }
      const target = await realpath(utf8(await git(cwd, ['rev-parse', '--show-toplevel'])).trim());
      if (target !== top) { warnings.push(`OUT_OF_SCOPE: git ${call.verb} targets a different repository; project checks were not applied there.`); continue; }
      if (call.verb === 'push') {
        const branch = utf8(await git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD'])).trim();
        const protectedBranch = /^(main$|master$|release\/)/.test(branch) ? branch : protectedDestination(call.args);
        if (protectedBranch) warnings.push(`Push to protected branch '${protectedBranch}' detected. Ensure build and unit tests pass and no open bugs the release gate blocks (S1; S1-S3 at workflow: full). These results were not evaluated by this reminder.`);
        if (call.args.some(arg => arg.dynamic)) warnings.push('NOT_ASSESSED: Push destination contains runtime expansion.');
        continue;
      }
      if (call.verb === 'add' || call.verb === 'stage') {
        const add = addSelection(call.args);
        if (add.dry || !add.specs.length) continue;
        if (add.uncertain) warnings.push('NOT_ASSESSED: git add pathspecs are dynamic; all current changes are observed.');
        const names = await paths(cwd, ['diff', '--name-only', '-z', '--', ...add.specs]);
        if (add.untracked) names.push(...await paths(cwd, ['ls-files', '--others', '--full-name', '-z', ...add.force ? [] : ['--exclude-standard'], '--', ...add.specs]));
        for (const path of names) pending.add(path);
        continue;
      }
      commitCount++;
      const take = selection(call.args);
      if (take.uncertain) warnings.push('NOT_ASSESSED: Commit pathspec file or runtime expansion cannot be read exactly; current changes are observed conservatively.');
      let only = take.only;
      if (take.specs.length) {
        try { await git(cwd, ['ls-files', '--error-unmatch', '--', ...take.specs]); }
        catch { take.specs.push(':/'); only = false; warnings.push('NOT_ASSESSED: A commit pathspec does not resolve to tracked files; all current changes are observed.'); }
      }
      const working = new Set<string>();
      if (only) {
        try { for (const path of await paths(cwd, ['diff', '--name-only', '-z', 'HEAD', '--', ...take.specs])) working.add(path); }
        catch { only = false; warnings.push('NOT_ASSESSED: No usable HEAD for a path-limited commit; index and working changes are observed.'); }
      }
      if (!only) {
        for (const path of await paths(top, ['diff', '--cached', '--name-only', '-z'])) {
          const local = scoped(path); if (local !== null && !selected.has(local)) selected.set(local, 'index');
        }
        for (const path of pending) working.add(path);
        if (take.working || take.specs.length) for (const path of await paths(cwd, ['diff', '--name-only', '-z', '--', ...take.working ? [':/'] : take.specs])) working.add(path);
      }
      for (const path of working) { const local = scoped(path); if (local !== null) selected.set(local, 'working'); }
    } catch (error) { warnings.push(`NOT_ASSESSED: git ${call.verb} selection failed: ${detail(error)}`); }
  }
  if (commitCount > 1) warnings.push('NOT_ASSESSED: Multiple commits use the current pre-command snapshot; intermediate repository state cannot be predicted.');
  if (selected.size) {
    const content = new Map<string, Buffer>();
    const indexed = [...selected].filter(([, mode]) => mode === 'index').map(([path]) => path);
    if (indexed.length) {
      try {
        const entries = await paths(top, ['ls-files', '--stage', '-z']);
        const hashes = new Map<string, string>();
        for (const entry of entries) {
          const match = /^(\d+) ([a-f0-9]+) (\d)\t([\s\S]+)$/.exec(entry);
          if (match && match[3] === '0') hashes.set(match[4]!, match[2]!);
        }
        // Read blocking data separately: an oversized image cannot invalidate otherwise readable JSON.
        const names = indexed.filter(path => hashes.has(prefix + path));
        const checked = names.length ? utf8(await git(top, ['cat-file', '--batch-check'], names.map(path => hashes.get(prefix + path)).join('\n') + '\n')).trimEnd().split('\n') : [];
        if (checked.length !== names.length) throw new Error('Incomplete staged object metadata');
        const batches: string[][] = []; let batch: string[] = [], batchSize = 0;
        for (const blocking of [true, false]) {
          for (const [i, path] of names.entries()) {
            if (dataFile.test(path) !== blocking) continue;
            const match = /^[a-f0-9]+ blob (\d+)$/.exec(checked[i]!);
            if (!match || Number(match[1]) > 16 * 1024 * 1024) {
              warnings.push(`NOT_ASSESSED: ${path} staged object is unavailable, non-blob, or exceeds the 16 MiB per-object observation limit.`);
              if (blocking) denied.push(`BLOCKED: ${path} staged data could not be validated.`);
              continue;
            }
            const size = Number(match[1]) + 100;
            if (batchSize + size > 24 * 1024 * 1024 && batch.length) { batches.push(batch); batch = []; batchSize = 0; }
            batch.push(path); batchSize += size;
          }
          if (batch.length) { batches.push(batch); batch = []; batchSize = 0; }
        }
        for (const names of batches) {
          try {
            const bytes = await git(top, ['cat-file', '--batch'], names.map(path => hashes.get(prefix + path)).join('\n') + '\n');
            let position = 0;
            for (const path of names) {
              const end = bytes.indexOf(10, position), header = end < 0 ? '' : bytes.subarray(position, end).toString('ascii');
              const match = /^[a-f0-9]+ blob (\d+)$/.exec(header);
              if (!match) throw new Error('Incomplete or non-blob staged object');
              const size = Number(match[1]); position = end + 1;
              if (position + size >= bytes.length || bytes[position + size] !== 10) throw new Error('Truncated staged object');
              content.set(path, bytes.subarray(position, position + size)); position += size + 1;
            }
          } catch (error) {
            warnings.push(`NOT_ASSESSED: Staged content batch could not be read: ${detail(error)}`);
            for (const path of names.filter(path => dataFile.test(path))) denied.push(`BLOCKED: ${path} staged data could not be validated.`);
          }
        }
      } catch (error) {
        warnings.push(`NOT_ASSESSED: Staged content could not be read: ${detail(error)}`);
        for (const path of indexed.filter(path => dataFile.test(path))) denied.push(`BLOCKED: ${path} staged data could not be validated.`);
      }
    }
    for (const [path, mode] of selected) {
      const lfs = content.get(path)?.subarray(0, 45).toString().startsWith('version https://git-lfs.github.com/spec/');
      if (mode !== 'working' && !lfs) continue;
      try {
        const absolute = await safePath(project, path), stat = await lstat(absolute);
        if (!stat.isFile()) throw new Error('Not a regular file');
        if (stat.size > 32 * 1024 * 1024) throw new Error('File exceeds the 32 MiB observation limit');
        content.set(path, await readFile(absolute));
        if (lfs) warnings.push(`NOT_ASSESSED: ${path} is an LFS pointer; JSON is checked against its working copy, whose identity with the staged LFS object is not established.`);
      } catch (error) {
        content.delete(path);
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') { if (lfs) warnings.push(`NOT_ASSESSED: ${path} is an LFS pointer with no working copy; JSON was not read.`); continue; }
        warnings.push(`NOT_ASSESSED: ${path} could not be read: ${detail(error)}`);
        if (dataFile.test(path)) denied.push(`BLOCKED: ${path} data could not be validated.`);
      }
    }
    // JSON is the sole blocking check and precedes advisory configuration/quality checks.
    for (const [path, bytes] of content) if (dataFile.test(path)) {
      try { JSON.parse(utf8(bytes).replace(/^\uFEFF/, '')); }
      catch { denied.push(`BLOCKED: ${path} is not valid UTF-8 JSON.`); }
    }
    if (!denied.length) {
      try {
        const { settings, warnings: settingWarnings } = await readSettings(project, ['modes.workflow', 'engine.name', 'engine.code_root', 'engine.test_root']);
        warnings.push(...settingWarnings);
        const workflow = settings['modes.workflow']?.value;
        const required = workflow === 'minimal' ? [] : workflow === 'full'
          ? ['Overview', 'Player Fantasy', 'Detailed', 'Formulas', 'Edge Cases', 'Dependencies', 'Tuning Knobs', 'Acceptance Criteria']
          : ['Overview', 'Detailed', 'Edge Cases', 'Dependencies', 'Acceptance Criteria'];
        const row = await resolveEngineRow(project, settings) as { code_root: { value: string | null; state: string; reason?: string } };
        const code = ['available', 'missing'].includes(row.code_root.state) ? row.code_root.value : null;
        if (!code && [...selected.keys()].some(path => sourceExtension.test(path))) warnings.push(`NOT_ASSESSED: Source files are committed but no valid code root is resolved (${row.code_root.reason ?? 'engine unset or ambiguous'}). Hardcoded-value and TODO-owner scans did not run. Use $game-studio-setup-engine or fix engine.code_root.`);
        for (const [path, bytes] of content) {
          let body: string;
          try { body = utf8(bytes); } catch { warnings.push(`NOT_ASSESSED: ${path} is not UTF-8 text; advisory scans did not run.`); continue; }
          const gdd = /^design\/gdd\/([^/]+\.md)$/.exec(path);
          if (gdd && !excludedGdd.test(gdd[1]!)) for (const section of required) {
            if (!body.toLowerCase().includes(section.toLowerCase())) warnings.push(`DESIGN: ${path} missing section required at workflow=${workflow}: ${section}`);
          }
          if (code && (code === '.' || path.startsWith(`${code}/`))) {
            if (codeExtension.test(path) && /(damage|health|speed|rate|chance|cost|duration)[\t\v\f\r ]*[:=][\t\v\f\r ]*[0-9]+/.test(body)) warnings.push(`CODE: ${path} may contain hardcoded gameplay values. Use data files.`);
            if (/(TODO|FIXME|HACK)[^(\n]/.test(body)) warnings.push(`STYLE: ${path} has TODO/FIXME without owner tag. Use TODO(name) format.`);
          }
        }
      } catch (error) { warnings.push(`NOT_ASSESSED: Advisory configuration/code-root checks failed: ${detail(error)}`); }
    }
  }
  const warning = [...new Set(warnings)].join('\n');
  return { ...warning ? { warning, context: warning } : {}, ...denied.length ? { deny: denied.join('\n') } : {} };
}
export const commandGuards: HookHandler = { name: 'command-guards', events: ['PreToolUse'], run: checkCommandGuards };
