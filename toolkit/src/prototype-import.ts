import { lstat, readdir, readFile, realpath, mkdir, rmdir } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { stringify } from 'yaml';
import { StudioError } from './contract.js';
import { safePath, readText } from './files.js';
import { exists } from './project.js';
import { runProcess } from './process.js';
import { applyInstall, type InstallPlan, type Change } from './install.js';
import { metadata } from './metadata.js';

const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const slug = (text: string) => text.toLowerCase().replace(/&[a-z#0-9]*;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
function validName(name: string) {
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(name)) throw new StudioError('INVALID_ARGUMENT', 'Import name must be 1–40 lowercase letters, digits or hyphens, starting with a letter or digit');
}
async function git(project: string, args: string[]) { return runProcess('git', args, { cwd: project }); }
async function gitAvailable(project: string) {
  try { return (await git(project, ['rev-parse', '--is-inside-work-tree'])).exitCode === 0; }
  catch (error) { if (error instanceof StudioError && error.code === 'DEPENDENCY_MISSING') return false; throw error; }
}
async function readSource(project: string, input: string) {
  const absolute = resolve(project, input);
  // The root itself and every entry must be real paths, not links into other source trees.
  await safePath(dirname(absolute), basename(absolute));
  const source = await realpath(absolute), stat = await lstat(source);
  const files: Record<string, Buffer> = Object.create(null);
  const skipped: { path: string; reason: string }[] = [];
  const shape = stat.isFile() ? 'file' : 'folder';
  if (stat.isFile()) files['index.html'] = await readFile(source);
  else if (stat.isDirectory()) {
    async function visit(prefix: string) {
      for (const entry of (await readdir(join(source, prefix), { withFileTypes: true })).sort((a, b) => Buffer.compare(Buffer.from(a.name), Buffer.from(b.name)))) {
        const path = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (['.git', 'node_modules', '.DS_Store', 'Thumbs.db'].includes(entry.name)) {
          skipped.push({ path: path + (entry.isDirectory() ? '/' : ''), reason: entry.name === '.git' ? 'History stays in the original' : entry.name === 'node_modules' ? 'Installed packages, not the game' : 'System file' }); continue;
        }
        const location = await safePath(source, path);
        if (entry.isDirectory()) await visit(path);
        else if (entry.isFile()) files[path] = await readFile(location);
        else throw new StudioError('UNSAFE_PATH', `Only regular source files can be imported: ${path}`, 4);
      }
    }
    await visit('');
  } else throw new StudioError('UNSAFE_PATH', 'Import source must be a regular file or directory', 4);
  return { source, shape, files, skipped };
}
function classify(files: Record<string, Buffer>, shape: string) {
  const paths = Object.keys(files), page = files['index.html']?.toString('utf8') ?? '';
  const has = (pattern: RegExp) => paths.some(path => pattern.test(path));
  if (shape === 'folder' && Object.hasOwn(files, 'package.json')) return { kind: 'web_project' as const, producer: null, reason: 'Top-level package.json: use setup-engine web for this existing build project' };
  if (!Object.hasOwn(files, 'index.html')) return { kind: 'not_a_game' as const, producer: null, reason: `No top-level index.html; available pages: ${paths.filter(path => !path.includes('/') && /\.html?$/i.test(path)).join(', ') || '(none)'}` };
  const producer = has(/\.pck$/) && has(/\.wasm$/) ? 'Godot'
    : has(/(^|\/)Build\/.*\.(data|framework\.js|loader\.js)(\.gz|\.br)?$|UnityLoader\.js$|\.unityweb$/) ? 'Unity'
    : has(/(^|\/)dmloader\.js$/) ? 'Defold'
    : has(/(^|\/)c3runtime\.js$/) || /c3runtime/i.test(page) ? 'Construct'
    : has(/(^|\/)gdjs\//) || /gdjs\./i.test(page) ? 'GDevelop'
    : has(/(^|\/)(rmmz_|rpg_)[a-z_]*\.js$/) ? 'RPG Maker'
    : /<tw-storydata/i.test(page) ? 'Twine'
    : /type="text\/bitsy"|bitsy's|var exportedGameData/i.test(page) ? 'Bitsy'
    : /pico8_|_cartdat/i.test(page) ? 'PICO-8' : null;
  if (producer) return { kind: 'export' as const, producer, reason: 'Engine/tool export is a reference for a remake' };
  const scripts = page + '\n' + paths.filter(path => /\.m?js$/.test(path)).map(path => files[path]!.toString('utf8')).join('\n');
  if (!/<script/i.test(scripts)) return { kind: 'not_a_game' as const, producer: null, reason: 'The page has no script' };
  if (!/<canvas|getContext|requestAnimationFrame|setInterval\(/.test(scripts)) return { kind: 'not_a_game' as const, producer: null, reason: 'No canvas or frame loop in page/local scripts' };
  return { kind: 'game' as const, producer: null, reason: 'Script and canvas/frame-loop observed; play quality is not assessed' };
}
async function inspection(project: string, input: string, given?: string) {
  const root = await realpath(project), source = await readSource(root, input), classification = classify(source.files, source.shape);
  const page = source.files['index.html']?.toString('utf8') ?? '';
  const title = [...page.replace(/\r?\n/g, ' ').matchAll(/<title[^>]*>([^<]*)<\/title>/gi)].at(-1)?.[1] ?? '';
  const from = given !== undefined ? 'given' : slug(title) ? 'title' : source.shape;
  let name = given ?? (slug(title) || slug(basename(source.source).replace(source.shape === 'file' ? /\.html?$/i : /$^/, '')) || 'game');
  validName(name);
  const base = classification.kind === 'export' ? 'references' : 'prototypes', isGit = await gitAvailable(root);
  if (given === undefined) {
    const original = name;
    for (let n = 2; await exists(await safePath(root, `${base}/${name}`)) || isGit && (await git(root, ['show-ref', '--verify', '--quiet', `refs/tags/baseline/${name}`])).exitCode === 0; n++) {
      name = `${original.slice(0, 40 - String(n).length - 1)}-${n}`;
    }
  }
  const rel = relative(root, source.source);
  const files = Object.entries(source.files).sort(([a], [b]) => Buffer.compare(Buffer.from(a), Buffer.from(b))).map(([path, content]) => ({ path, bytes: content.length, sha256: sha(content) }));
  const observation = { project: root, source: source.source, shape: source.shape, location: rel !== '..' && !rel.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`) && !isAbsolute(rel) ? 'inside' : 'outside',
    ...classification, accepted: ['game', 'export'].includes(classification.kind), name, nameFrom: from, directory: `${base}/${name}`, files, skipped: source.skipped,
    big: files.filter(file => file.bytes > 50 * 1024 * 1024).map(file => ({ path: file.path, bytes: file.bytes, MiB: Math.floor(file.bytes / 1048576) })),
    total: { files: files.length, bytes: files.reduce((sum, file) => sum + file.bytes, 0) }, gitAvailable: isGit, qualityAssessed: false as const };
  return { observation, bytes: source.files };
}
export async function inspectPrototypeImport(project: string, source: string, name?: string) {
  return (await inspection(project, source, name)).observation;
}
async function attributeChange(project: string, directory: string): Promise<Change> {
  let original: Buffer | null;
  try { original = await readFile(await safePath(project, '.gitattributes')); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; original = null; }
  const line = `/${directory}/** -text -eol`;
  const content = original?.toString('utf8') ?? '';
  const after = content.split(/\r?\n/).includes(line) ? original : Buffer.concat([original ?? Buffer.alloc(0), Buffer.from(`${original?.length && original.at(-1) !== 10 ? '\n' : ''}${line}\n`)]);
  return { path: '.gitattributes', before: original?.toString('base64') ?? null, after: after?.toString('base64') ?? null, encoding: 'base64' };
}
export async function readImportFiles(source: string) { return (await readSource(dirname(source), source)).files; }

export async function copyPrototypeImport(project: string, source: string, name?: string, dryRun = false) {
  const { observation, bytes } = await inspection(project, source, name);
  if (!observation.accepted) throw new StudioError('IMPORT_REFUSED', observation.reason, 3);
  const target = await safePath(observation.project, observation.directory);
  if (await exists(target)) throw new StudioError('FILE_CONFLICT', `Destination already exists: ${observation.directory}`, 4);
  const changes: Change[] = Object.entries(bytes).map(([path, content]) => ({ path: `${observation.directory}/${path}`, before: null, after: content.toString('base64'), encoding: 'base64' }));
  // A tracked attributes rule protects normal clone line endings. No .git writes, commit or tag are implicit.
  if (observation.kind === 'game') {
    const attributes = await attributeChange(observation.project, observation.directory);
    if (attributes.before !== attributes.after && (observation.source === observation.project || observation.project.startsWith(observation.source + (process.platform === 'win32' ? '\\' : '/')))) throw new StudioError('FILE_CONFLICT', 'Importing the project root would modify its original .gitattributes; choose a separate source or destination project', 4);
    changes.push(attributes);
  }
  const plan: InstallPlan = { project: observation.project, version: metadata.version, changes };
  if (!dryRun) {
    await mkdir(dirname(target), { recursive: true });
    try { await mkdir(target); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new StudioError('FILE_CONFLICT', `Destination appeared: ${observation.directory}`, 4); throw error; }
    try { await applyInstall(plan); }
    catch (error) {
      // Rollback may leave empty directories. Remove only empty directories within our exclusive claim.
      const directories = new Set<string>(['']);
      for (const path of Object.keys(bytes)) { let parent = dirname(path); while (parent !== '.') { directories.add(parent); parent = dirname(parent); } }
      for (const path of [...directories].sort((a, b) => b.length - a.length)) await rmdir(path ? await safePath(target, path) : target).catch(() => {});
      throw error;
    }
    for (const file of observation.files) if (sha(await readFile(await safePath(observation.project, `${observation.directory}/${file.path}`))) !== file.sha256) {
      throw new StudioError('FILE_CONFLICT', `Copied bytes changed after the transaction: ${file.path}`, 4);
    }
  }
  return { ...observation, files: observation.files.map(file => ({ ...file, path: `${observation.directory}/${file.path}` })), plannedChanges: plan.changes.filter(change => change.before !== change.after).map(change => ({ path: change.path, action: change.before === null ? 'create' : 'update' })),
    copied: dryRun ? null : { files: observation.files.length, status: 'same' }, baseline: { status: 'not_created', tag: `baseline/${observation.name}`, authorizationRequired: true,
      commands: observation.kind === 'game' ? [...(observation.gitAvailable ? [] : [['git', 'init']]), ['git', 'add', '--', observation.directory, '.gitattributes'], ['git', 'commit', '--only', '-m', `Import baseline ${observation.name}`, '--', observation.directory, '.gitattributes'], ['git', 'tag', `baseline/${observation.name}`]] : [] },
    warnings: ['No Git initialization, commit or tag was performed. Review attributes/filters, authorize a baseline commit/tag, then verify its stored bytes; nested/user Git attributes may override the tracked line.'] };
}
// Hash raw Git blob output, never decode binary data or cap it to the text process runner's limit.
async function blobHash(project: string, spec: string): Promise<string | null> {
  return new Promise((resolveHash, reject) => {
    const child = spawn('git', ['cat-file', 'blob', spec], { cwd: project, shell: false, stdio: ['ignore', 'pipe', 'ignore'] });
    const hash = createHash('sha256'), timer = setTimeout(() => child.kill('SIGKILL'), 60_000);
    child.stdout.on('data', chunk => hash.update(chunk));
    child.once('error', error => { clearTimeout(timer); reject(new StudioError('DEPENDENCY_MISSING', `Cannot read Git blob: ${error.message}`, 3)); });
    child.once('close', (code, signal) => { clearTimeout(timer); if (signal) reject(new StudioError('ASSESSMENT_UNAVAILABLE', 'Git blob read was interrupted', 3)); else resolveHash(code === 0 ? hash.digest('hex') : null); });
  });
}
export async function verifyPrototypeBaseline(project: string, name: string, source: string) {
  validName(name);
  const { observation } = await inspection(project, source, name), tag = `refs/tags/baseline/${name}`;
  if (!observation.gitAvailable) throw new StudioError('DEPENDENCY_MISSING', 'No Git project; no baseline tag can be verified', 3);
  const resolved = await git(observation.project, ['rev-parse', '--verify', `${tag}^{commit}`]);
  if (resolved.exitCode !== 0) throw new StudioError('DEPENDENCY_MISSING', `Missing baseline tag: baseline/${name}`, 3);
  const commit = resolved.stdout.trim();
  if (!/^[a-f0-9]{40,64}$/.test(commit)) throw new StudioError('ASSESSMENT_UNAVAILABLE', 'Cannot resolve baseline commit', 3);
  const files = [];
  for (const file of observation.files) {
    const actual = await blobHash(observation.project, `${commit}:${observation.directory}/${file.path}`);
    files.push({ ...file, actualSha256: actual, status: actual === null ? 'missing' : actual === file.sha256 ? 'same' : 'differs' });
  }
  return { project: observation.project, tag: `baseline/${name}`, commit, directory: observation.directory, files, verified: files.filter(file => file.status === 'same').length, total: files.length, complete: files.every(file => file.status === 'same'), qualityAssessed: false };
}
export async function planPrototypeImportRecord(project: string, name: string, source: string) {
  const { observation } = await inspection(project, source, name);
  if (!observation.accepted) throw new StudioError('IMPORT_REFUSED', observation.reason, 3);
  const changes: Change[] = [], kept: string[] = [];
  for (const file of observation.files) {
    const path = `${observation.directory}/${file.path}`, bytes = await readFile(await safePath(observation.project, path));
    if (sha(bytes) !== file.sha256) throw new StudioError('FILE_CONFLICT', `Source and copied file differ: ${path}`, 4);
    const before = bytes.toString('base64'); changes.push({ path, before, after: before, encoding: 'base64' });
  }
  const provenance = `${observation.directory}/assets/provenance.yaml`;
  const existing = await readText(await safePath(observation.project, provenance));
  if (existing !== null) kept.push(provenance);
  else changes.push({ path: provenance, before: null, after: '# Imported bytes; origins remain unknown until evidenced.\n' + stringify(observation.files.map(file => ({ path: file.path, sha256: file.sha256, origin: 'unknown' }))) });
  const evidence = `${observation.directory}/evidence/door.md`;
  const before = await readText(await safePath(observation.project, evidence));
  if (before !== null) kept.push(evidence);
  else {
    const escape = (value: string) => value.replaceAll('|', '\\|').replace(/[\r\n]/g, ' ');
    const report = `# Brought in: ${name}\n\n- Source: ${escape(observation.source)} (${observation.shape})\n- Original only read; original history retained.\n- Baseline: not asserted by this record. Run baseline verification separately; no Git commit/tag is created here.\n\n| File | Bytes | SHA-256 |\n|---|---|---|\n`
      + observation.files.map(file => `| ${escape(file.path)} | ${file.bytes} | ${file.sha256} |`).join('\n') + '\n\nLeft out:\n' + (observation.skipped.map(file => `- ${escape(file.path)}: ${file.reason}`).join('\n') || 'None.') + '\n';
    changes.push({ path: evidence, before: null, after: report });
  }
  if (observation.kind === 'game') changes.push(await attributeChange(observation.project, observation.directory));
  return { plan: { project: observation.project, version: metadata.version, changes } satisfies InstallPlan, kept, source: observation.source, directory: observation.directory, qualityAssessed: false };
}
