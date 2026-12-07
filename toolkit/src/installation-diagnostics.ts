import { access, stat } from 'node:fs/promises';
import { constants } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';
import { findBrowser } from './capture.js';
import { readConfig, readSettings } from './config.js';
import { safePath } from './files.js';
import { StudioError } from './contract.js';

interface Availability {
  state: 'available' | 'missing' | 'not_assessed';
  path: string | null;
  source: string;
  reason: string;
  next: string;
  executionAssessed: false;
}

export async function inspectBrowser(): Promise<Availability> {
  const source = process.env.GAME_STUDIO_BROWSER ? 'GAME_STUDIO_BROWSER' : 'browser discovery';
  try {
    return { state: 'available', path: await findBrowser(), source, executionAssessed: false,
      reason: 'An executable file was found; browser startup and rendering have not been tested.',
      next: 'Run capture explicitly when browser evidence is required.' };
  } catch (error) {
    return { state: error instanceof StudioError && error.code === 'DEPENDENCY_MISSING' ? 'missing' : 'not_assessed',
      path: null, source, executionAssessed: false, reason: (error as Error).message,
      next: 'Set GAME_STUDIO_BROWSER to an installed Chromium-family executable; doctor does not install or start it.' };
  }
}

// The suite's executable lookup is private. Match its literal project-relative/PATH
// lookup here without launching commands or expanding shell expressions.
async function findEnginePath(value: string, project: string, directory: boolean): Promise<string | null> {
  const candidates = /[/\\]/.test(value) || directory ? [resolve(project, value)]
    : (process.env.PATH ?? '').split(delimiter).flatMap(folder => process.platform === 'win32'
      ? ['', '.exe', '.cmd', '.bat'].map(ext => join(folder, value + ext)) : [join(folder, value)]);
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (directory ? !info.isDirectory() : !info.isFile()) continue;
      await access(candidate, directory ? constants.R_OK : constants.X_OK);
      return resolve(candidate);
    } catch (error) {
      if (!['ENOENT', 'ENOTDIR', 'EACCES'].includes((error as NodeJS.ErrnoException).code ?? '')) throw error;
    }
  }
  return null;
}

export async function inspectEngineAvailability(project: string) {
  const base = { state: 'not_assessed' as Availability['state'], path: null as string | null, source: 'unset',
    executionAssessed: false as const, name: null as unknown, declaredVersion: null as unknown,
    warnings: [] as string[], reason: '', next: 'Use engine setup to declare the engine and its literal path; then explicitly run its verification or configured build/test workflow.' };
  try {
    const { settings, warnings } = await readSettings(project, ['engine.name', 'engine.version']);
    base.name = settings['engine.name']!.value;
    base.declaredVersion = settings['engine.version']!.value;
    base.warnings = warnings;
    if (!base.name) return { ...base, reason: 'No supported engine is configured.' };
    if (base.name === 'Web') return { ...base, state: 'available', source: 'current Node process', path: process.execPath,
      reason: 'The toolkit Node runtime is running. Browser availability is reported separately; project dependencies and build/test scripts have not been executed.',
      next: 'Inspect configured Web commands and explicitly run the required build/test or capture.' };
    const config = await readConfig(await safePath(project, 'project.yaml'));
    const engine = config.engine;
    if (engine !== undefined && engine !== null && (typeof engine !== 'object' || Array.isArray(engine))) {
      return { ...base, source: 'project.yaml:engine', reason: 'engine must be a mapping.' };
    }
    const configured = engine && typeof engine === 'object' && !Array.isArray(engine) ? engine.path : undefined;
    const value = configured ?? (base.name === 'Godot' ? 'godot' : base.name === 'Unity' ? 'Unity' : null);
    base.source = configured !== undefined && configured !== null ? 'project.yaml:engine.path' : value ? 'PATH' : 'unset';
    if (value === null) return { ...base, reason: 'No Unreal engine root is configured; custom commands are not executed or parsed to guess an installation.' };
    if (typeof value !== 'string' || !value.trim() || /[\0\r\n]/.test(value)) {
      return { ...base, reason: 'Configured engine path must be a nonempty single-line literal path/name; no fallback was selected.' };
    }
    const directory = base.name === 'Unreal';
    const path = await findEnginePath(value, project, directory);
    return { ...base, state: path ? 'available' : 'missing', path, requestedPath: value,
      availabilityScope: directory ? 'engine-root-directory' : 'executable-file',
      reason: path ? `${directory ? 'A readable directory' : 'An executable file'} was found; engine identity, version, license and build/test capability are not assessed.`
        : `Configured ${directory ? 'engine root' : 'editor executable'} is unavailable: ${value}. No editor was started or alternative configured command inferred.` };
  } catch (error) {
    return { ...base, reason: (error as Error).message };
  }
}
