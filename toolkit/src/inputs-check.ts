import { lstat, open, readFile, readdir, realpath } from 'node:fs/promises';
import { safePath } from './files.js';
import { StudioError } from './contract.js';

interface Unassessed { path: string; reason: string }
const compare = (a: string, b: string) => Buffer.compare(Buffer.from(a), Buffer.from(b));
const errorText = (error: unknown) => error instanceof Error ? error.message : String(error);
function normalize(spec: string) {
  let value = spec.replaceAll('\\', '/');
  if (!value || /[\0\t\r\n:]/.test(value) || value.startsWith('/') || value.startsWith('~')) throw new StudioError('INVALID_ARGUMENT', `Input spec must be a nonempty project-relative path/glob: ${spec}`);
  if (value.startsWith('./')) value = value.slice(2);
  if (value.endsWith('/')) value = value.slice(0, -1);
  if (value === '.') return value;
  if (!value || value.split('/').some(part => !part || part === '.' || part === '..')) throw new StudioError('INVALID_ARGUMENT', `Input spec has unsafe path segments: ${spec}`);
  return value;
}
function glob(pattern: string) {
  let result = '^';
  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i]!;
    if (char === '*') {
      if (pattern[i + 1] === '*') { i++; if (pattern[i + 1] === '/') { i++; result += '(?:.*/)?'; } else result += '.*'; }
      else result += '[^/]*';
    } else if (char === '?') result += '[^/]';
    else if (char === '[') {
      const end = pattern.indexOf(']', i + 1);
      if (end > i + 2) {
        let body = pattern.slice(i + 1, end); if (body.startsWith('!')) body = '^' + body.slice(1);
        result += '[' + body + ']'; i = end;
      } else result += '\\[';
    } else result += /[\\.+()^$|{}\[\]]/.test(char) ? '\\' + char : char;
  }
  try { return new RegExp(result + '$'); }
  catch { throw new StudioError('INVALID_ARGUMENT', `Invalid input glob: ${pattern}`); }
}

/** Declared input presence/content observations; no file content is returned. */
export async function inspectInputs(project: string, positional: string[], options: { from?: string; fromText?: string } = {}) {
  if (options.from !== undefined && options.fromText !== undefined) throw new StudioError('INVALID_ARGUMENT', 'Provide a spec file or text, not both');
  const root = await realpath(project);
  if (!(await lstat(root)).isDirectory()) throw new StudioError('INVALID_ARGUMENT', 'Input root must be a directory');
  const extra = options.from !== undefined ? await readFile(await safePath(root, options.from), 'utf8') : options.fromText ?? '';
  const specs = [...positional, ...extra.split('\n').map(line => line.replace(/\r$/, '').replace(/^[\t ]+|[\t ]+$/g, '')).filter(line => line && !line.startsWith('#'))];
  if (!specs.length) throw new StudioError('INVALID_ARGUMENT', 'Provide at least one input spec');
  // Validate all specs before observing any target.
  const parsed = specs.map(spec => { const path = normalize(spec), wildcard = /[*?\[]/.test(path); return { spec: spec.replace(/^\.[/\\]/, ''), path, wildcard, directories: /[/\\]$/.test(spec), regex: wildcard ? glob(path) : null }; });
  const rows = [], unassessed: Unassessed[] = [];
  for (const input of parsed) {
    const issues: Unassessed[] = [], files: string[] = [], directories: string[] = [];
    const note = (path: string, error: unknown) => { const issue = { path, reason: errorText(error) }; if (!issues.some(item => item.path === path && item.reason === issue.reason)) issues.push(issue); };
    async function info(path: string) {
      try { return await lstat(path === '.' ? root : await safePath(root, path)); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') note(path, error); return null; }
    }
    async function walk(path: string) {
      try {
        const entries = await readdir(path ? await safePath(root, path) : root, { withFileTypes: true });
        for (const entry of entries.sort((a, b) => compare(a.name, b.name))) {
          const child = path ? `${path}/${entry.name}` : entry.name;
          if (entry.isSymbolicLink()) { note(child, 'Symbolic link not followed'); continue; }
          if (entry.isDirectory()) { directories.push(child); await walk(child); }
          else if (entry.isFile()) files.push(child);
          else note(child, 'Not a regular file or directory');
        }
      } catch (error) { note(path, error); }
    }
    async function hasContent(path: string): Promise<boolean> {
      try {
        const absolute = await safePath(root, path), handle = await open(absolute, 'r');
        try {
          if (!(await handle.stat()).isFile()) throw new Error('Not a regular file');
          const buffer = Buffer.alloc(64 * 1024);
          for (;;) {
            const { bytesRead } = await handle.read(buffer, 0, buffer.length, null);
            if (!bytesRead) return false;
            // C-locale whitespace from the source: non-ASCII text and binary bytes are content.
            if (buffer.subarray(0, bytesRead).some(byte => byte !== 32 && (byte < 9 || byte > 13))) return true;
          }
        } finally { await handle.close(); }
      } catch (error) { note(path, error); return false; }
    }
    let matches: string[] = [], literalFolder = false;
    if (input.wildcard) {
      const parts = input.path.split('/'), first = parts.findIndex(part => /[*?\[]/.test(part));
      const base = parts.slice(0, first).join('/');
      const baseInfo = base ? await info(base) : await lstat(root);
      if (baseInfo?.isDirectory()) { if (base) directories.push(base); await walk(base); }
      matches = (input.directories ? directories : files).filter(path => input.regex!.test(path)).sort(compare);
    } else {
      const target = await info(input.path);
      if (target?.isDirectory()) { literalFolder = true; await walk(input.path === '.' ? '' : input.path); matches = files.sort(compare); }
      else if (target?.isFile()) matches = [input.path];
      else if (target) note(input.path, 'Not a regular file or directory');
    }
    let found = false;
    if (input.directories && input.wildcard) {
      for (const path of matches) for (const file of files.filter(file => file.startsWith(`${path}/`))) if (await hasContent(file)) { found = true; break; }
    } else for (const path of matches) if (await hasContent(path)) { found = true; break; }
    const status = found ? 'FOUND' : issues.length ? 'UNASSESSED' : literalFolder || matches.length ? 'EMPTY' : 'ABSENT';
    rows.push({ spec: input.spec, normalized: input.path, status, matches: issues.length ? null : matches.length, observedMatches: matches.length,
      first: matches[0] ?? null, complete: !issues.length, unassessed: issues });
    unassessed.push(...issues);
  }
  return { project: root, counts: { inputs: rows.length, found: rows.filter(row => row.status === 'FOUND').length,
    empty: rows.filter(row => row.status === 'EMPTY').length, absent: rows.filter(row => row.status === 'ABSENT').length,
    unassessed: rows.filter(row => row.status === 'UNASSESSED').length }, rows, unassessed, complete: !unassessed.length, qualityAssessed: false,
    exitCode: unassessed.length ? 3 : 0 };
}
