import { lstat, readFile, realpath } from 'node:fs/promises';
import { parseConfig } from './config.js';
import { planConfigMigration } from './config-migrate.js';
import { readLegacyPreferences } from './legacy-config.js';
import { StudioError } from './contract.js';
import { safePath } from './files.js';
import { metadata } from './metadata.js';
import type { Change, InstallPlan } from './install.js';

const projectFile = 'project.yaml';
const dependencies = ['production/migration-report.md', 'production/stage.txt', 'production/review-mode.txt',
  '.claude/docs/technical-preferences.md', 'docs/technical-preferences.md', 'project.local.yaml'];

async function snapshot(root: string, path: string): Promise<string | null> {
  const absolute = await safePath(root, path);
  try {
    const stat = await lstat(absolute);
    if (!stat.isFile() || stat.nlink !== 1) throw new StudioError('UNSAFE_PATH', `Configuration initialization needs a regular unlinked file: ${path}`, 4);
    return (await readFile(absolute)).toString('base64');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}
function validateConfiguration(bytes: string, path: string): void {
  let text: string;
  try { text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Buffer.from(bytes, 'base64')); }
  catch { throw new StudioError('INVALID_CONFIG', `${path} is not valid UTF-8`); }
  const document = parseConfig(text, path);
  if (document.has('schema_version') && document.get('schema_version') !== 1) {
    throw new StudioError('INVALID_CONFIG', `${path} must use schema_version: 1 when declared`);
  }
}

/** Create only the configuration container. The caller applies this guarded plan with applyInstall. */
export async function planConfigInit(input: string) {
  const project = await realpath(input);
  if (!(await lstat(project)).isDirectory()) throw new StudioError('INVALID_ARGUMENT', 'Configuration root must be an existing directory');
  const plan: InstallPlan = { project, version: metadata.version, changes: [] };
  const configuration = await snapshot(project, projectFile);
  if (configuration !== null) {
    validateConfiguration(configuration, projectFile);
    return { plan, action: 'noop' as const, reason: 'Existing valid project.yaml is preserved byte for byte', warnings: [] as string[], qualityAssessed: false as const };
  }
  const guards: Change[] = await Promise.all(dependencies.map(async path => {
    const before = await snapshot(project, path);
    return { path, before, after: before, encoding: 'base64' as const };
  }));
  const local = guards.find(change => change.path === 'project.local.yaml')!;
  if (local.before !== null) validateConfiguration(local.before, local.path);
  const migration = await planConfigMigration(project);
  // Also honor values still consumed by the runtime's legacy fallback reader, including Primary/Input Methods.
  const fallback = await readLegacyPreferences(project);
  if (migration.action === 'migrate' || migration.unmigrated.length || guards[0]!.before !== null ||
      Object.keys(fallback.values).length || fallback.input.methods !== null || fallback.input.primary !== null) {
    throw new StudioError('MIGRATION_REQUIRED', 'Legacy configuration or an incomplete migration exists; preview config migrate and resolve its unmigrated values before initialization', 4);
  }
  for (const guard of guards) {
    if (await snapshot(project, guard.path) !== guard.before) throw new StudioError('FILE_CONFLICT', `Configuration input changed during initialization planning: ${guard.path}`, 4);
  }
  if (await snapshot(project, projectFile) !== null) throw new StudioError('FILE_CONFLICT', 'project.yaml appeared during initialization planning', 4);
  plan.changes.push(...guards, { path: projectFile, before: null, after: 'schema_version: 1\n' });
  return { plan, action: 'create' as const, reason: 'Create schema-only project.yaml; stage, rigor and all other choices remain unset', warnings: migration.warnings, qualityAssessed: false as const };
}
