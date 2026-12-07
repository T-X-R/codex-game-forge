import { lstat, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { isSeq, parseDocument } from 'yaml';
import { StudioError } from './contract.js';
import { hash, readText, safePath } from './files.js';
import { applyInstall, describePlan, type InstallPlan } from './install.js';
import { metadata } from './metadata.js';
import { npmPath } from './runtime.js';
import { runProcess } from './process.js';

export const threePins = { three: '0.186.1', esbuild: '0.28.2' } as const;
export interface VendorThreeOptions { addons?: string[]; mode?: 'auto' | 'bundled' | 'served'; allowNetwork?: boolean }
interface Runtime { npmPath: typeof npmPath; runProcess: typeof runProcess; fetch: typeof fetch }
const runtime: Runtime = { npmPath, runProcess, fetch: (...args) => fetch(...args) };
const cdn = `https://cdn.jsdelivr.net/npm/three@${threePins.three}/`;
const registry = 'https://registry.npmjs.org/';
function fail(message: string): never { throw new StudioError('VENDOR_FAILED', message, 4); }
function addonPaths(input: string[] = []) {
  if (!Array.isArray(input) || input.length > 128) throw new StudioError('INVALID_ARGUMENT', 'Specify at most 128 add-on paths');
  const names = new Set<string>();
  for (const path of input) {
    if (typeof path !== 'string' || !/^(?:[A-Za-z0-9_-]+\/)*[A-Za-z_$][A-Za-z0-9_$]*$/.test(path)) throw new StudioError('INVALID_ARGUMENT', `Invalid add-on path without .js: ${path}`);
    const name = path.split('/').at(-1)!;
    if (names.has(name)) throw new StudioError('INVALID_ARGUMENT', `Duplicate add-on export name: ${name}`);
    names.add(name);
  }
  return [...input];
}
async function download(url: string, io: Runtime) {
  let response: Response;
  try { response = await io.fetch(url, { redirect: 'error', signal: AbortSignal.timeout(60_000) }); }
  catch (error) { return fail(`Cannot fetch pinned ${url}: ${(error as Error).message}`); }
  if (!response.ok) fail(`Cannot fetch pinned ${url}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length) fail(`Empty response from ${url}`);
  return bytes;
}
function provenance(before: string | null, names: string[], mode: string) {
  const document = parseDocument(before ?? '[]');
  if (document.errors.length) fail('Malformed assets/provenance.yaml; preserve and repair it before vendoring');
  const root = document.toJS() ?? [];
  const mapping = !Array.isArray(root) && root && typeof root === 'object' && Array.isArray(root.assets);
  const value = mapping ? root.assets : root;
  if (!Array.isArray(value)) fail('assets/provenance.yaml must be a sequence or contain an assets sequence');
  const warnings: string[] = [], additions: string[] = [];
  for (const path of names) {
    if (value.some((item: { path?: string } | null) => item && item.path === path)) { warnings.push(`Kept existing provenance for ${path}; check it against vendor/three-source.json before shipping`); continue; }
    additions.push(path === 'vendor/three-source.json'
      ? `- path: ${path}\n  origin: code\n  tool: "game-studio vendor metadata"\n  date: ${new Date().toISOString().slice(0, 10)}\n  ships: true\n`
      : `- path: ${path}\n  origin: licensed\n  source: {product: three.js, version: "${threePins.three}", url: https://threejs.org}\n  licence: {id: MIT}\n  tool: "${mode === 'bundled' ? `esbuild ${threePins.esbuild}; global THREE` : 'downloaded pinned local modules from cdn.jsdelivr.net'}"\n  date: ${new Date().toISOString().slice(0, 10)}\n  ships: true\n`);
  }
  if (mapping && additions.length) {
    const sequence = document.get('assets', true);
    if (!isSeq(sequence)) fail('assets must be a YAML sequence');
    for (const record of parseDocument(additions.join('')).toJS()) sequence.add(record);
    return { after: document.toString(), warnings, added: additions.length };
  }
  // Preserve comments and existing records byte-for-byte. A literal empty YAML
  // sequence must be replaced, since appending a block sequence would be invalid.
  const base = before !== null && value.length === 0 && /^\s*\[\]\s*$/.test(before) ? '' : before ?? '';
  const after = additions.length ? base + (base && !base.endsWith('\n') ? '\n' : '') + additions.join('') : before;
  if (after !== null && parseDocument(after).errors.length) fail('Cannot append provenance without changing its existing structure');
  return { after, warnings, added: additions.length };
}

/** Explicit acquisition only. Dry-run never fetches or launches npm. */
export async function vendorThree(projectInput: string, game: string, options: VendorThreeOptions = {}, dryRun = false, expectPlan?: string, io: Runtime = runtime) {
  const project = await realpath(projectInput), folder = await safePath(project, game);
  let folderInfo;
  try { folderInfo = await lstat(folder); } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  if (!folderInfo?.isDirectory()) throw new StudioError('DEPENDENCY_MISSING', `No game folder: ${game}`, 3);
  const addons = addonPaths(options.addons), requestedMode = options.mode ?? 'auto';
  if (!['auto', 'bundled', 'served'].includes(requestedMode)) throw new StudioError('INVALID_ARGUMENT', 'Mode must be auto, bundled or served');
  let npm: string | undefined;
  if (requestedMode !== 'served') {
    try { npm = await io.npmPath(); }
    catch (error) { if (!(error instanceof StudioError) || error.code !== 'DEPENDENCY_MISSING' || requestedMode === 'bundled') throw error; }
  }
  const mode = npm ? 'bundled' : 'served';
  const entry = `export * from 'three';\n${addons.map(path => `export { ${path.split('/').at(-1)} } from 'three/addons/${path}.js';`).join('\n')}\n`;
  const assets = mode === 'bundled' ? ['vendor/three.js', 'vendor/three.LICENSE.txt', 'vendor/three-source.json']
    : ['vendor/three.module.js', 'vendor/three.core.js', 'vendor/three.LICENSE.txt', 'vendor/three-source.json'];
  const paths = [...assets, 'assets/provenance.yaml'];
  const snapshots = await Promise.all(paths.map(async path => ({ path: `${game}/${path}`, before: await readText(await safePath(project, `${game}/${path}`), 'base64') })));
  const planHash = hash(JSON.stringify({ project, game, addons, mode, pins: threePins, snapshots }));
  const rows: string[][] = [['mode', mode], ['entry', entry.trim().replace(/\n/g, ' ')], ...addons.map(path => ['addon', path.split('/').at(-1)!, mode === 'bundled' ? 'bundled' : 'missing'])];
  const network = mode === 'bundled' ? { hosts: ['registry.npmjs.org'], packages: [`three@${threePins.three}`, `esbuild@${threePins.esbuild}`, `@esbuild/*@${threePins.esbuild} (platform metadata; host binary only)`], scripts: false }
    : { hosts: ['cdn.jsdelivr.net'], urls: ['build/three.module.js', 'build/three.core.js', 'LICENSE'].map(path => cdn + path), scripts: false };
  const wiring = mode === 'bundled' ? { script: '<script src="vendor/three.js"></script>', placement: 'before config.js and game scripts', global: 'THREE', fileUrl: 'classic bundle; verify actual game file/offline behavior' }
    : { importMap: { imports: { three: './vendor/three.module.js' } }, module: "import * as THREE from 'three';", serve: ['game-forge', 'preview', game, '--project', project], fileUrl: 'unsupported; serve local modules', addons: 'missing; no add-on import map or exports are claimed' };
  if (mode === 'served') rows.push(['serve', 'game-forge', 'preview', game, '--project', project]);
  const common = { project, game, mode, pins: threePins, addons, rows, network, wiring, planHash, dryRun, qualityAssessed: false, planScope: 'options and existing destination bytes only; dry-run does not fetch or preview downloaded content' };
  if (dryRun) return { ...common, exitCode: 0, wrote: [], warnings: mode === 'served' && addons.length ? ['Requested add-ons are missing in served fallback'] : [], assessment: 'acquisition intent only; no download or write' };
  if (options.allowNetwork !== true) throw new StudioError('NETWORK_REQUIRED', 'This operation fetches the declared pinned dependencies; pass --allow-network when covered by the current task authorization', 3);
  if (!expectPlan || expectPlan !== planHash) throw new StudioError('FILE_CONFLICT', 'Preview destinations with --dry-run and use its unchanged --expect-plan hash', 4);
  const work = await mkdtemp(join(tmpdir(), 'game-studio-three-'));
  try {
    const output = new Map<string, Buffer>();
    let acquisition: unknown;
    if (mode === 'bundled') {
      await writeFile(join(work, 'package.json'), '{"name":"game-studio-three-vendor","private":true}\n');
      await writeFile(join(work, 'entry.js'), entry);
      await writeFile(join(work, 'user.npmrc'), '');
      await writeFile(join(work, 'global.npmrc'), '');
      const installed = await io.runProcess(process.execPath, [npm!, 'install', '--ignore-scripts', '--include=optional', '--no-audit', '--no-fund', '--loglevel=error', '--fetch-retries=4', '--cache', join(work, 'npm-cache'), '--registry', registry, '--userconfig', join(work, 'user.npmrc'), '--globalconfig', join(work, 'global.npmrc'), '--package-lock=true', `three@${threePins.three}`, `esbuild@${threePins.esbuild}`], { cwd: work, timeoutMs: 300_000 });
      if (installed.exitCode) fail(`Pinned npm acquisition failed (${installed.exitCode}): ${installed.stderr.slice(0, 1200)}`);
      const lock = JSON.parse(await readFile(join(work, 'package-lock.json'), 'utf8'));
      const packages: { package: string; version: string; resolved: string; integrity: string }[] = [];
      for (const [path, value] of Object.entries(lock.packages ?? {}) as [string, { version?: string; resolved?: string; integrity?: string }][]) {
        if (!path) continue;
        if (!/^node_modules\/(?:three|esbuild|@esbuild\/[a-z0-9-]+)$/.test(path) || !value.resolved?.startsWith(registry) || !value.integrity || value.version !== (path === 'node_modules/three' ? threePins.three : threePins.esbuild)) fail(`Unexpected acquired dependency/source: ${path}`);
        packages.push({ package: path.slice(13), version: value.version ?? '', resolved: value.resolved, integrity: value.integrity });
      }
      for (const name of ['three', 'esbuild'] as const) {
        const pkg = JSON.parse(await readFile(join(work, 'node_modules', name, 'package.json'), 'utf8'));
        if (pkg.name !== name || pkg.version !== threePins[name] || pkg.license !== 'MIT' || !packages.some(p => p.package === name && p.version === threePins[name])) fail(`Acquired ${name} does not match its pinned version/license`);
      }
      // esbuild's JS launcher locates the installed host optional package; no
      // lifecycle script or user-configured ESBUILD_BINARY_PATH is executed.
      const runner = `delete process.env.ESBUILD_BINARY_PATH; process.argv = [process.execPath, ${JSON.stringify(join(work, 'node_modules/esbuild/bin/esbuild'))}, ...process.argv.slice(1)]; require(process.argv[1]);`;
      const built = await io.runProcess(process.execPath, ['-e', runner, 'entry.js', '--bundle', '--format=iife', '--global-name=THREE', '--minify', '--legal-comments=eof', '--log-level=error', '--outfile=out.js'], { cwd: work, timeoutMs: 120_000 });
      if (built.exitCode) fail(`Bundle failed; check the requested named add-on exports (${built.exitCode}): ${built.stderr.slice(0, 1200)}`);
      output.set('vendor/three.js', await readFile(join(work, 'out.js')));
      output.set('vendor/three.LICENSE.txt', await readFile(join(work, 'node_modules/three/LICENSE')));
      acquisition = { registry, packages, tool: `esbuild ${threePins.esbuild}`, scripts: false };
    } else {
      for (const [path, source] of [['vendor/three.module.js', 'build/three.module.js'], ['vendor/three.core.js', 'build/three.core.js'], ['vendor/three.LICENSE.txt', 'LICENSE']] as const) output.set(path, await download(cdn + source, io));
      acquisition = { urls: ['build/three.module.js', 'build/three.core.js', 'LICENSE'].map(path => cdn + path), tool: 'Node fetch', missingAddons: addons };
    }
    for (const [path, bytes] of output) if (!bytes.length) fail(`Empty acquired artifact: ${path}`);
    const manifest = { schemaVersion: 1, product: 'three.js', version: threePins.three, mode, addons: mode === 'bundled' ? addons : [], missingAddons: mode === 'served' ? addons : [], license: { id: 'MIT', file: 'vendor/three.LICENSE.txt' }, source: 'https://threejs.org', acquisition, files: [...output].map(([path, bytes]) => ({ path, bytes: bytes.length, sha256: hash(bytes) })) };
    output.set('vendor/three-source.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
    const provenanceSnapshot = snapshots.at(-1)!.before;
    let before: string | null = null;
    if (provenanceSnapshot !== null) {
      try { before = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(provenanceSnapshot, 'base64')); }
      catch { fail('Non-UTF-8 provenance; preserve it and repair explicitly'); }
    }
    const origin = provenance(before, assets, mode);
    if (origin.after !== null) output.set('assets/provenance.yaml', Buffer.from(origin.after));
    const plan: InstallPlan = { project, version: metadata.version, changes: snapshots.map(snapshot => ({ ...snapshot, after: output.get(snapshot.path.slice(game.length + 1))?.toString('base64') ?? snapshot.before, encoding: 'base64' })) };
    await applyInstall(plan);
    for (const [path, bytes] of output) {
      const actual = await readFile(await safePath(project, `${game}/${path}`));
      if (!actual.equals(bytes)) fail(`Written vendor artifact differs from downloaded/bundled bytes: ${path}`);
      if (path !== 'assets/provenance.yaml') rows.push(['file', `${game}/${path}`, String(bytes.length)]);
    }
    rows.push(['origin', origin.added ? 'added' : 'kept']);
    return { ...describePlan(plan), ...common, exitCode: 0, wrote: plan.changes.filter(change => change.before !== change.after).map(change => change.path), manifest,
      warnings: [...origin.warnings, ...(mode === 'served' && addons.length ? ['Requested add-ons are missing in served fallback; core module acquisition is complete, requested add-on functionality is not'] : [])],
      assessment: 'acquired and written vendor bytes verified; actual browser/game behavior remains unassessed' };
  } finally { await rm(work, { recursive: true, force: true }); }
}
