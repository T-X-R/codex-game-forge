import { readFile, stat } from 'node:fs/promises';
import { canonicalRoot, hash, safePath } from './files.js';
import { loadManifest } from './install.js';
import { resourcePath } from './resources.js';

/** File availability is not an InstructionLoaded event or proof of host compliance. */
export async function inspectInstructions(project: string) {
  const root = await canonicalRoot(project);
  const { manifest } = await loadManifest(root);
  const paths = new Set(['AGENTS.md', ...Object.keys(manifest.files).filter(path =>
    /^\.agents\/skills\/game-studio(?:-[a-z0-9]+)*\/SKILL\.md$/.test(path) ||
    /^\.codex\/agents\/game-studio-[a-z0-9-]+\.toml$/.test(path))]);
  const sources: { path: string; state: 'available' | 'missing' | 'not_assessed'; sha256: string | null; reason?: string }[] = [];
  for (const path of [...paths].sort()) {
    try {
      const file = await safePath(root, path), info = await stat(file);
      if (!info.isFile() || info.size > 1024 * 1024) throw new Error('Expected a regular instruction file of at most 1 MiB');
      sources.push({ path, state: 'available', sha256: hash(await readFile(file)) });
    } catch (error) {
      sources.push({ path, state: (error as NodeJS.ErrnoException).code === 'ENOENT' ? 'missing' : 'not_assessed',
        sha256: null, reason: (error as Error).message });
    }
  }
  return { mechanism: 'explicit-inspection', automaticLoadEvent: 'unavailable', loadVerified: false,
    scope: 'Project AGENTS.md and installer-owned toolkit Skill/role entrypoints; no global instruction scan', sources,
    limitations: ['Available files and their hashes do not prove host loading, path-trigger behavior or agent compliance.',
      'Unowned instructions are outside this inventory; absence from the list is not evidence they were not loaded.'],
    readGuidance: { path: await resourcePath('studio/docs/explicit-read-guidance.md'), automaticInterception: false },
    notifications: { mechanism: 'native-codex-presentation', customEventInstalled: false, deliveryAssessed: false } };
}
