import { readFile, writeFile, realpath, stat } from 'node:fs/promises';
import { basename, delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runProcess } from './process.js';
import { metadata } from './metadata.js';
import { resourcePath } from './resources.js';
import { exists } from './project.js';
import { readText, safePath, atomicWrite, hash } from './files.js';
import { StudioError } from './contract.js';
import { lockInstallation } from './install.js';

export async function runtimeFiles(): Promise<Record<string, string>> {
  return {
    '.game-studio/package.json': `${JSON.stringify({ name: 'game-studio-project-runtime', private: true,
      dependencies: { [metadata.name]: metadata.version } }, null, 2)}\n`,
    '.game-studio/run.cjs': await readFile(await resourcePath('studio/codex/run.cjs.template'), 'utf8'),
  };
}

export interface RuntimePointer { schemaVersion: 1; version: string; directory: string; archiveHash: string }
export async function runtimeLocation(project: string, expectedVersion: string) {
  const content = await readText(await safePath(project, '.game-studio/runtime.json'));
  if (content === null) return { relative: '.game-studio', pointer: null };
  let pointer: RuntimePointer;
  try {
    pointer = JSON.parse(content);
    if (pointer.schemaVersion !== 1 || pointer.version !== expectedVersion ||
        !/^runtimes\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(pointer.directory) ||
        !/^[a-f0-9]{64}$/.test(pointer.archiveHash)) throw new Error();
  } catch { throw new StudioError('INVALID_INSTALLATION', 'Invalid active runtime generation; preserve its pointer and recover the installation', 4); }
  return { relative: `.game-studio/${pointer.directory}`, pointer };
}

export async function installationBusy(project: string) {
  for (const path of ['install.lock', 'transaction.json', 'recovery.lock']) {
    if (await readText(await safePath(project, `.game-studio/${path}`)) !== null) return true;
  }
  return false;
}

export async function inspectRuntime(project: string, holdingInstallLock = false) {
  if (!holdingInstallLock && await installationBusy(project)) return { state: 'installing', expectedVersion: null, installedVersion: null, entry: null, runtimeRoot: null };
  const packagePath = await safePath(project, '.game-studio/package.json');
  const content = await readText(packagePath);
  if (content === null) return { state: 'unattached', expectedVersion: null, installedVersion: null, entry: null, runtimeRoot: null };
  let expectedVersion: string;
  try {
    expectedVersion = JSON.parse(content).dependencies[metadata.name];
    if (typeof expectedVersion !== 'string' || !/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/.test(expectedVersion)) throw new Error();
  } catch { throw new StudioError('INVALID_INSTALLATION', 'Runtime package must pin an exact toolkit version', 4); }
  const location = await runtimeLocation(project, expectedVersion);
  const runtimeRoot = await safePath(project, location.relative);
  const root = await safePath(project, `${location.relative}/node_modules/${metadata.name}`);
  const entry = join(root, 'dist/cli.js');
  if (location.pointer) {
    const generation = await readText(join(runtimeRoot, 'package.json'));
    try {
      if (generation === null || JSON.parse(generation).dependencies?.[metadata.name] !== expectedVersion) throw new Error();
    } catch { throw new StudioError('INVALID_INSTALLATION', 'Active runtime generation does not match the project pin; no legacy fallback is allowed', 4); }
  }
  const installed = await readText(join(root, 'package.json'));
  if (installed === null) return { state: 'missing', expectedVersion, installedVersion: null, entry, runtimeRoot };
  let value;
  try { value = JSON.parse(installed); }
  catch { throw new StudioError('INVALID_INSTALLATION', 'Malformed installed toolkit package', 4); }
  const state = value.name !== metadata.name || value.version !== expectedVersion ? 'mismatch'
    : await exists(entry) ? 'ready' : 'missing';
  return { state, expectedVersion, installedVersion: value.version, entry, runtimeRoot };
}

export async function npmPath(): Promise<string> {
  const binary = dirname(process.execPath);
  const candidates = [join(binary, '../lib/node_modules/npm/bin/npm-cli.js'), join(binary, 'node_modules/npm/bin/npm-cli.js')];
  if (process.env.npm_execpath) candidates.unshift(process.env.npm_execpath);
  for (const entry of (process.env.PATH ?? '').split(delimiter).filter(Boolean)) {
    const directory = process.platform === 'win32' ? entry.replace(/^"(.*)"$/, '$1') : entry;
    candidates.push(join(directory, 'npm'), join(directory, 'node_modules/npm/bin/npm-cli.js'),
      join(directory, '../lib/node_modules/npm/bin/npm-cli.js'));
  }
  for (const candidate of candidates) {
    try {
      const resolved = await realpath(candidate);
      // Unix npm is normally a symlink; Windows npm.cmd has the JS entry beside it.
      // Never give a shell/batch shim to Node or execute npm to discover its location.
      if (basename(resolved) !== 'npm-cli.js' || !(await stat(resolved)).isFile()) continue;
      const firstLine = (await readFile(resolved, 'utf8')).split(/\r?\n/, 1)[0]!;
      if (firstLine.startsWith('#!') && !/^#!\s*(?:\S*[/\\])?(?:node(?:\.exe)?(?:\s|$)|env\s+(?:-S\s+)?node(?:\.exe)?(?:\s|$))/.test(firstLine)) continue;
      return resolved;
    } catch (error) {
      if (!['ENOENT', 'ENOTDIR', 'EACCES', 'ELOOP'].includes((error as NodeJS.ErrnoException).code ?? '')) throw error;
    }
  }
  throw new StudioError('DEPENDENCY_MISSING', 'npm-cli.js is required; install npm alongside Node or make its installation available on PATH', 3);
}

export async function restoreRuntime(project: string, archive?: string, dryRun = false, offline = false) {
  if (await installationBusy(project)) throw new StudioError('INSTALL_LOCKED', 'Wait for installation or run game-forge recover after its writer exits', 4);
  if ((await inspectRuntime(project)).state === 'unattached') throw new StudioError('NEEDS_INPUT', 'Attach this project before restoring its runtime', 4);
  if (dryRun) return restoreUnlocked(project, archive, true, offline);
  const release = await lockInstallation(project);
  try { return await restoreUnlocked(project, archive, false, offline); }
  finally { await release(); }
}

async function restoreUnlocked(project: string, archive?: string, dryRun = false, offline = false) {
  const runtime = await inspectRuntime(project, !dryRun);
  if (runtime.state === 'unattached') throw new StudioError('NEEDS_INPUT', 'Attach this project before restoring its runtime', 4);
  const location = await runtimeLocation(project, runtime.expectedVersion!);
  const root = await safePath(project, location.relative);
  const lock = await safePath(project, `${location.relative}/package-lock.json`);
  const locked = await exists(lock);
  if (archive && locked) throw new StudioError('FILE_CONFLICT', 'A runtime lock already exists; restore it without --archive', 4);
  if (!locked && !archive && metadata.private) throw new StudioError('DEPENDENCY_MISSING', 'This build is distributed as a GitHub archive. For the first restore, supply --archive /path/to/game-studio.tgz.', 3);
  const args = [locked ? 'ci' : 'install', '--ignore-scripts', '--no-audit', '--no-fund'];
  if (archive) args.push(join(root, 'runtime.tgz'));
  if (offline) args.push('--offline');
  const plan = { project, expectedVersion: runtime.expectedVersion, process: { executable: 'npm', args, cwd: root },
    network: !offline, writes: [`${location.relative}/node_modules/`, ...(!locked ? [`${location.relative}/package-lock.json`] : []), ...(archive ? [`${location.relative}/runtime.tgz`] : [])],
    archive: archive ? resolve(archive) : null };
  if (dryRun) return plan;
  const packagePath = await safePath(project, `${location.relative}/package.json`);
  const original = (await readText(packagePath))!;
  if (archive) {
    const target = await safePath(project, `${location.relative}/runtime.tgz`);
    const content = await readFile(resolve(archive));
    if (location.pointer && hash(content) !== location.pointer.archiveHash) throw new StudioError('FILE_CONFLICT', 'Archive differs from this runtime generation', 4);
    if (await exists(target)) {
      if (!(await readFile(target)).equals(content)) throw new StudioError('FILE_CONFLICT', 'Project runtime.tgz differs from the selected archive', 4);
    } else await writeFile(target, content, { flag: 'wx' });
  }
  try {
    const execution = await runProcess(process.execPath, [await npmPath(), ...args], { cwd: root, timeoutMs: 120_000,
      env: { ...process.env, npm_config_ignore_scripts: 'true' } });
    if (execution.exitCode !== 0) throw new StudioError('RESTORE_FAILED',
      `npm restore exited ${execution.exitCode}: ${(execution.stderr || execution.stdout).slice(0, 1000)}`,
      [124, 130].includes(execution.exitCode) ? execution.exitCode : 3);
  } catch (error) {
    if (error instanceof StudioError && [124, 130].includes(error.exitCode)) throw error;
    throw new StudioError('RESTORE_FAILED', `npm could not restore the project runtime: ${(error as Error).message.slice(0, 1000)}`, 3);
  } finally { if (await readText(packagePath) !== original) await atomicWrite(packagePath, original); }
  if (archive) {
    const value = JSON.parse((await readText(lock))!);
    value.packages[''].dependencies = JSON.parse(original).dependencies;
    if (!value.packages[`node_modules/${metadata.name}`]) throw new StudioError('RUNTIME_MISMATCH', 'Archive did not install the expected toolkit package', 4);
    value.packages[`node_modules/${metadata.name}`].resolved = 'file:runtime.tgz';
    await atomicWrite(lock, `${JSON.stringify(value, null, 2)}\n`);
  }
  if ((await inspectRuntime(project, true)).state !== 'ready') throw new StudioError('RUNTIME_MISMATCH', 'Restored archive does not match the project version pin', 4);
  return plan;
}

export const ownEntry = fileURLToPath(new URL('./cli.js', import.meta.url));
