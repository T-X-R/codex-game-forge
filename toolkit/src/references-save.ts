import { lstat, readFile, readdir, realpath, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { canonicalRoot, hash, safePath } from './files.js';
import { applyInstall, type InstallPlan } from './install.js';
import { StudioError } from './contract.js';
import { metadata } from './metadata.js';

export type ReferenceInput = string | { path?: string; source?: string; mediaType?: string };
export interface ReferenceItem {
  source: string; inputPath: string | null; resolvedPath: string | null;
  action: 'save' | 'keep' | 'missing' | 'not_assessed';
  destination: string | null; bytes: number | null; sha256: string | null;
  formatSource: 'signature' | 'declared-media-type' | null; reason: string | null;
}

function imageExtension(bytes: Buffer, mediaType?: string): { extension: string; formatSource: ReferenceItem['formatSource'] } | null {
  let extension: string | null = null;
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) extension = 'png';
  else if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) extension = 'jpg';
  else if (['GIF87a', 'GIF89a'].includes(bytes.subarray(0, 6).toString('ascii'))) extension = 'gif';
  else if (bytes.length >= 12 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') extension = 'webp';
  if (extension) return { extension, formatSource: 'signature' };
  if (mediaType && /^image\/[a-z0-9][a-z0-9.+-]*$/i.test(mediaType)) {
    const subtype = mediaType.slice(6).toLowerCase();
    return { extension: subtype === 'jpeg' || subtype === 'jpg' ? 'jpg' : ['png', 'gif', 'webp'].includes(subtype) ? subtype : 'img', formatSource: 'declared-media-type' };
  }
  return null;
}

/** Plan only explicit file imports; this helper never searches private chat/session storage. */
export async function planReferencesSave(projectInput: string, inputs: ReferenceInput[]) {
  if (!Array.isArray(inputs) || !inputs.length) throw new StudioError('INVALID_ARGUMENT', 'Provide at least one local reference image or unresolved attachment source');
  const project = await canonicalRoot(projectInput);
  if (!(await stat(project)).isDirectory()) throw new StudioError('INVALID_ARGUMENT', 'Reference destination project must be a directory');
  const plan: InstallPlan = { project, version: metadata.version, changes: [] };
  const items: ReferenceItem[] = [], images: { item: ReferenceItem; bytes: Buffer; extension: string }[] = [], warnings: string[] = [];
  for (const input of inputs) {
    const value = typeof input === 'string' ? { path: input } : input;
    if (!value || typeof value !== 'object' || Array.isArray(value)
      || ['path', 'source', 'mediaType'].some(key => value[key as keyof typeof value] !== undefined && typeof value[key as keyof typeof value] !== 'string')) {
      throw new StudioError('INVALID_ARGUMENT', 'Each reference must be a file path or an object with string path/source/mediaType fields');
    }
    const path = value.path?.trim() ? value.path : null;
    const item: ReferenceItem = { source: value.source ?? path ?? '(unresolved attachment)', inputPath: path, resolvedPath: null,
      action: 'not_assessed', destination: null, bytes: null, sha256: null, formatSource: null, reason: null };
    items.push(item);
    if (!path) { item.reason = 'No local file path for this attachment; supply its actual exported image file'; continue; }
    if (path.includes('\0') || /^[a-z][a-z0-9+.-]*:\/\//i.test(path)) { item.reason = 'Input must name an actual local file, not an attachment identifier or URL'; continue; }
    let bytes: Buffer;
    try {
      const absolute = await realpath(resolve(project, path)); item.resolvedPath = absolute;
      if (!(await stat(absolute)).isFile()) { item.action = 'missing'; item.reason = 'Input is not a regular local file'; continue; }
      bytes = await readFile(absolute);
    } catch (error) {
      item.action = 'missing'; item.reason = `Local image could not be read: ${(error as Error).message}`; continue;
    }
    if (!bytes.length) { item.reason = 'The supplied file is empty'; continue; }
    const format = imageExtension(bytes, value.mediaType);
    if (!format) { item.reason = 'No supported image signature or explicit image media type; request an actual image file'; continue; }
    item.bytes = bytes.length; item.sha256 = hash(bytes); item.formatSource = format.formatSource;
    images.push({ item, bytes, extension: format.extension });
  }
  if (images.length) {
    const directory = await safePath(project, 'references');
    let names: string[] = [];
    try { names = (await readdir(directory)).sort(); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    const occupied = new Set<string>(), existing: { path: string; bytes: Buffer; planned: boolean }[] = [];
    for (const name of names) {
      const numbered = /^pasted-([1-9][0-9]*)\./.exec(name); if (numbered) occupied.add(numbered[1]!);
      try {
        const path = `references/${name}`, absolute = await safePath(project, path);
        if ((await lstat(absolute)).isFile()) existing.push({ path, bytes: await readFile(absolute), planned: false });
      } catch (error) { warnings.push(`Existing reference was left untouched and excluded from duplicate matching: ${name}: ${(error as Error).message}`); }
    }
    for (const { item, bytes, extension } of images) {
      const same = existing.find(entry => entry.bytes.equals(bytes));
      if (same) {
        item.action = 'keep'; item.destination = same.path;
        // Verify an actual reused file still has its observed bytes when the transaction applies.
        if (!same.planned && !plan.changes.some(change => change.path === same.path)) {
          const content = bytes.toString('base64'); plan.changes.push({ path: same.path, before: content, after: content, encoding: 'base64' });
        }
      } else {
        let number = 1; while (occupied.has(String(number))) number++;
        const path = `references/pasted-${number}.${extension}`; await safePath(project, path);
        plan.changes.push({ path, before: null, after: bytes.toString('base64'), encoding: 'base64' });
        occupied.add(String(number)); existing.push({ path, bytes, planned: true }); item.action = 'save'; item.destination = path;
      }
    }
  }
  const unresolved = items.filter(item => item.action === 'missing' || item.action === 'not_assessed').length;
  return { plan, items, warnings, exitCode: images.length === 0 ? 3 : unresolved ? 4 : 0,
    imageContentAssessed: false, observation: 'Image signature or caller-declared media type only; original bytes are preserved without image decoding or visual acceptance.' };
}

/** Missing inputs do not prevent saving the other explicitly supplied readable images. */
export async function saveReferences(project: string, inputs: ReferenceInput[], options: { dryRun?: boolean } = {}) {
  const result = await planReferencesSave(project, inputs);
  if (!options.dryRun) await applyInstall(result.plan);
  return { ...result, dryRun: !!options.dryRun, items: result.items.map(item => ({ ...item,
    outcome: options.dryRun && (item.action === 'save' || item.action === 'keep' && result.plan.changes.some(change => change.path === item.destination && change.before === null))
      ? 'planned' : item.action === 'save' ? 'saved' : item.action === 'keep' ? 'kept' : item.action })) };
}
