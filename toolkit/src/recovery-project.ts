import { realpath } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { exists, resolveProject } from './project.js';
import { canonicalRoot, safePath } from './files.js';
import { StudioError } from './contract.js';

/** Normal discovery owns project/Git boundaries; only unfinished installs add markers. */
export async function resolveRecoveryProject(explicit?: string, cwd = process.cwd()) {
  if (explicit !== undefined) return canonicalRoot(resolve(explicit));
  let initialized: string | null = null;
  let missing: unknown;
  try { initialized = await resolveProject(undefined, cwd); }
  catch (error) {
    if (!(error instanceof StudioError) || error.code !== 'PROJECT_NOT_FOUND') throw error;
    missing = error;
  }
  let path = await realpath(cwd);
  while (path !== initialized) {
    for (const marker of ['transaction.json', 'install.lock', 'recovery.lock']) {
      if (await exists(await safePath(path, `.game-studio/${marker}`))) return path;
    }
    const parent = dirname(path);
    if (parent === path || await exists(join(path, '.git'))) break;
    path = parent;
  }
  if (initialized !== null) return initialized;
  throw missing;
}
