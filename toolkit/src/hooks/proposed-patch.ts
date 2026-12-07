import { readFile, realpath, stat } from 'node:fs/promises';
import { isAbsolute, relative, sep, posix, win32 } from 'node:path';
import { safePath } from '../files.js';
import { StudioError } from '../contract.js';

export interface ProposedChange {
  path: string; before: string | null; after: string | null;
  operation: 'add' | 'update' | 'delete' | 'move-source' | 'move-target';
}
export interface PatchObservation { changes: ProposedChange[]; issues: string[]; complete: boolean; qualityAssessed: false }
type Chunk = { context?: string; old: string[]; next: string[]; same: [number, number][]; eof: boolean };
type Hunk = { path: string; kind: 'add' | 'update' | 'delete'; contents: string; move?: string; chunks: Chunk[] };
function invalid(message: string): never { throw new StudioError('PATCH_NOT_ASSESSED', message, 3); }
const emptyChunk = (): Chunk => ({ old: [], next: [], same: [], eof: false });

/** Observational parser for the native patch format, not a shell/patch executor.
 * Matching and newline behavior checked against OpenAI codex rust-v0.170.0
 * apply-patch/{streaming_parser,file_update,seek_sequence,text_file}.rs. */
function parsePatch(input: string): Hunk[] {
  let lines = trim(input).split(/\r?\n/);
  if (/^<<["']?EOF["']?$/.test(lines[0] ?? '') && lines.at(-1) === 'EOF') lines = lines.slice(1, -1);
  if (trim(lines[0] ?? '') !== '*** Begin Patch' || trim(lines.at(-1) ?? '') !== '*** End Patch') invalid('Missing native patch boundaries');
  const hunks: Hunk[] = [];
  let current: Hunk | undefined;
  function complete() {
    if (current?.kind === 'update' && (!current.chunks.length || current.chunks.some(chunk => !chunk.old.length && !chunk.next.length))) invalid(`Empty update for ${current.path}`);
  }
  for (let i = 1; i < lines.length - 1; i++) {
    const line = lines[i]!, marker = current?.kind === 'update' ? trimEnd(line) : trim(line);
    if (marker.startsWith('*** Environment ID:')) invalid('Environment-targeted patches require a verified environment binding');
    const header = /^\*\*\* (Add|Update|Delete) File: (.+)$/.exec(marker);
    if (header) {
      complete(); current = { path: header[2]!, kind: header[1]!.toLowerCase() as Hunk['kind'], contents: '', chunks: [] }; hunks.push(current); continue;
    }
    if (!current) invalid(`Unexpected patch line ${i + 1}`);
    if (current.kind === 'add') {
      if (!line.startsWith('+')) invalid(`Invalid added line ${i + 1}`);
      current.contents += `${line.slice(1)}\n`; continue;
    }
    if (current.kind === 'delete') invalid(`Unexpected content after delete at line ${i + 1}`);
    if (!current.chunks.length && current.move === undefined && marker.startsWith('*** Move to: ')) { current.move = marker.slice(13); continue; }
    const last = current.chunks.at(-1);
    if (last?.eof && marker === '') continue;
    if (marker === '@@' || marker.startsWith('@@ ')) {
      if (last && !last.old.length && !last.next.length) invalid(`Empty chunk at line ${i + 1}`);
      current.chunks.push({ ...emptyChunk(), ...(marker.length > 2 ? { context: marker.slice(3) } : {}) }); continue;
    }
    if (last?.eof) invalid(`Expected a new chunk after end-of-file at line ${i + 1}`);
    if (marker === '*** End of File') {
      if (!last || !last.old.length && !last.next.length) invalid(`Empty end-of-file chunk at line ${i + 1}`);
      last.eof = true; continue;
    }
    if (line && ![' ', '+', '-'].includes(line[0]!)) invalid(`Invalid update line ${i + 1}`);
    if (!last) current.chunks.push(emptyChunk());
    const chunk = current.chunks.at(-1)!;
    if (!line || line[0] === ' ') { chunk.same.push([chunk.old.length, chunk.next.length]); chunk.old.push(line.slice(1)); chunk.next.push(line.slice(1)); }
    else if (line[0] === '+') chunk.next.push(line.slice(1));
    else chunk.old.push(line.slice(1));
  }
  complete(); if (!hunks.length) invalid('No file operations in patch'); return hunks;
}
const trim = (text: string) => text.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '');
const trimEnd = (text: string) => text.replace(/\p{White_Space}+$/gu, '');
const unicode = (text: string) => trim(text).replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u2018-\u201B]/g, "'")
  .replace(/[\u201C-\u201F]/g, '"').replace(/[\u00A0\u2002-\u200A\u202F\u205F\u3000]/g, ' ');
function seek(lines: string[], pattern: string[], start: number, eof: boolean): number {
  if (!pattern.length) return start;
  const begin = eof ? Math.max(start, lines.length - pattern.length) : start;
  for (const normalize of [(s: string) => s, trimEnd, trim, unicode]) {
    for (let i = begin; i <= lines.length - pattern.length; i++) if (pattern.every((text, n) => normalize(text) === normalize(lines[i + n]!))) return i;
  }
  return -1;
}
function update(original: string, chunks: Chunk[]) {
  const source: { text: string; ending: string }[] = [];
  const pattern = /([^\r\n]*)(\r\n|\r|\n|$)/g;
  for (const match of original.matchAll(pattern)) { if (!match[0]) break; source.push({ text: match[1]!, ending: match[2]! }); }
  const preferred = source.find(line => line.ending)?.ending ?? '\n', lines = source.map(line => line.text);
  const replacements: { start: number; length: number; next: string[] }[] = [];
  let cursor = 0;
  for (const chunk of chunks) {
    if (chunk.context !== undefined) { const at = seek(lines, [chunk.context], cursor, false); if (at < 0) invalid(`Context not found: ${chunk.context}`); cursor = at + 1; }
    if (!chunk.old.length) { replacements.push({ start: lines.length, length: 0, next: chunk.next }); continue; }
    let old = chunk.old, next = chunk.next, at = seek(lines, old, cursor, chunk.eof);
    if (at < 0 && old.at(-1) === '') { old = old.slice(0, -1); if (next.at(-1) === '') next = next.slice(0, -1); at = seek(lines, old, cursor, chunk.eof); }
    if (at < 0) invalid('Expected update lines were not found in the current source');
    let a = 0, b = 0;
    for (const [x, y] of chunk.same) {
      if (x >= old.length || y >= next.length) break;
      if (a !== x || b !== y) replacements.push({ start: at + a, length: x - a, next: next.slice(b, y) });
      a = x + 1; b = y + 1;
    }
    if (a !== old.length || b !== next.length) replacements.push({ start: at + a, length: old.length - a, next: next.slice(b) });
    cursor = at + old.length;
  }
  replacements.sort((a, b) => a.start - b.start);
  const result: typeof source = []; cursor = 0;
  for (const replacement of replacements) {
    if (replacement.start < cursor) invalid('Overlapping update chunks cannot be reconstructed');
    result.push(...source.slice(cursor, replacement.start), ...replacement.next.map(text => ({ text, ending: preferred })));
    cursor = replacement.start + replacement.length;
  }
  result.push(...source.slice(cursor));
  return result.map(line => line.text + (line.ending || preferred)).join('');
}

/** Resolve paths against the event cwd, reject unsafe reads, and simulate all changes in memory. */
export async function reconstructPatch(projectInput: string, cwdInput: string, patch: string): Promise<PatchObservation> {
  const result: PatchObservation = { changes: [], issues: [], complete: false, qualityAssessed: false };
  try {
    const project = await realpath(projectInput), cwd = await realpath(cwdInput);
    const subdir = relative(project, cwd);
    if (isAbsolute(subdir) || subdir === '..' || subdir.startsWith(`..${sep}`)) invalid('Patch cwd is outside the project');
    const hunks = parsePatch(patch), staged = new Map<string, string | null>();
    async function path(raw: string) {
      const relativePath = patchRelativePath(project, cwd, raw, projectInput);
      await safePath(project, relativePath); return relativePath;
    }
    async function contents(name: string): Promise<string | null> {
      if (staged.has(name)) return staged.get(name)!;
      const file = await safePath(project, name);
      try {
        const info = await stat(file);
        if (!info.isFile() || info.size > 8 * 1024 * 1024) invalid(`Expected text file of at most 8 MiB: ${name}`);
        return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await readFile(file));
      } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
    }
    function add(change: ProposedChange) { staged.set(change.path, change.after); result.changes.push(change); }
    for (const hunk of hunks) {
      const name = await path(hunk.path), before = await contents(name);
      if (hunk.kind === 'add') add({ path: name, before, after: hunk.contents, operation: 'add' });
      else {
        if (before === null) invalid(`Cannot ${hunk.kind} missing file: ${name}`);
        if (hunk.kind === 'delete') add({ path: name, before, after: null, operation: 'delete' });
        else {
          const after = update(before, hunk.chunks);
          if (hunk.move !== undefined) {
            const target = await path(hunk.move), overwritten = await contents(target);
            add({ path: target, before: overwritten, after, operation: 'move-target' });
            add({ path: name, before, after: null, operation: 'move-source' });
          } else add({ path: name, before, after, operation: 'update' });
        }
      }
    }
    result.complete = true;
  } catch (error) { result.issues.push(error instanceof Error ? error.message : 'Could not reconstruct proposed patch'); }
  return result;
}

/** Pure native-platform resolution; tests may pass win32 without pretending to test its filesystem. */
export function patchRelativePath(project: string, cwd: string, raw: string, inputProject = project, platform: NodeJS.Platform = process.platform): string {
  const paths = platform === 'win32' ? win32 : posix;
  if (!raw || /[\0\r\n]/.test(raw)) invalid('Empty or control-character patch path');
  if (platform === 'win32') {
    if (/^[A-Za-z]:/.test(raw) && !paths.isAbsolute(raw)) invalid('Drive-relative patch paths are ambiguous');
    if (raw.slice(paths.parse(raw).root.length).includes(':')) invalid('Alternate data streams are not supported');
  } else if (/[\\:]/.test(raw)) invalid('Backslashes or colon paths are unsupported on this platform');
  const outside = (value: string) => value === '..' || value.startsWith(`..${paths.sep}`) || paths.isAbsolute(value);
  const fromInput = paths.relative(paths.resolve(inputProject), raw);
  const absolute = paths.isAbsolute(raw) && !outside(fromInput) ? paths.resolve(project, fromInput) : paths.resolve(cwd, raw);
  const result = paths.relative(project, absolute);
  if (!result || outside(result)) invalid('Patch path is outside the project or names its root');
  return result.split(paths.sep).join('/');
}

/** Syntactic targets only: usable after a write, when previous contents no longer exist. */
export function patchTargets(input: string) {
  return parsePatch(input).map(hunk => ({
    kind: hunk.kind === 'add' ? 'A' as const : hunk.kind === 'delete' ? 'D' as const : 'M' as const,
    path: hunk.move ?? hunk.path,
    ...(hunk.move !== undefined ? { removedPath: hunk.path } : {}),
  }));
}
