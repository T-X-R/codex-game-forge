import { lstat, readFile, readdir, realpath } from 'node:fs/promises';
import { basename } from 'node:path';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';
import { ForgeError } from './contract.js';
import { hash, readText, safePath } from './files.js';
import { applyInstall, describePlan, type InstallPlan } from './install.js';
import { metadata } from './metadata.js';

type Row = string[];
export interface ItchZipOptions { dist?: string; output?: string }
export interface ZipFile { path: string; bytes: Buffer; mode?: number }
export const sourceLimits = { files: 1000, unpackedBytes: 500_000_000, singleFileBytes: 200_000_000 } as const;
const max32 = 0xffff_ffff;
const max16 = 0xffff;
function invalid(message: string): never { throw new ForgeError('ZIP_INVALID', message, 4); }
function formatLimit(message: string): never { throw new ForgeError('ASSESSMENT_INCOMPLETE', `ZIP input boundary: ${message}`, 3); }
function zipName(name: string) {
  if (!name || name.includes('\\') || name.includes(':') || name.includes('\0') || name.split('/').some(part => !part || part === '.' || part === '..')) invalid(`Unsafe ZIP entry path: ${name}`);
  if (Buffer.byteLength(name) > max16) formatLimit('UTF-8 entry name exceeds 65535 bytes');
}
function exactNumber(value: number, label: string) {
  if (!Number.isSafeInteger(value) || value < 0) formatLimit(`${label} is outside the exact integer range`);
  return value;
}
export function zipInputBounds(files: { path: string; bytes: number }[]) {
  let total = 0;
  for (const file of files) { zipName(file.path); exactNumber(file.bytes, 'Source size'); total = exactNumber(total + file.bytes, 'Total source size'); }
  return total;
}
function extra64(values: number[]) {
  if (!values.length) return Buffer.alloc(0);
  const data = Buffer.alloc(4 + 8 * values.length); data.writeUInt16LE(1, 0); data.writeUInt16LE(8 * values.length, 2);
  values.forEach((value, index) => data.writeBigUInt64LE(BigInt(exactNumber(value, 'ZIP64 value')), 4 + index * 8));
  return data;
}
/** Metadata-only constructor also allows size/offset boundaries to be checked without huge buffers. */
export function zipEntryHeaders(path: string, size: number, packedSize: number, checksum: number, offset: number, method: number, mode = 0o100644) {
  zipName(path); exactNumber(size, 'Entry size'); exactNumber(packedSize, 'Packed size'); exactNumber(offset, 'Entry offset');
  const name = Buffer.from(path), size64 = size >= max32 || packedSize >= max32;
  const localExtra = extra64(size64 ? [size, packedSize] : []);
  const centralExtra = extra64([...(size >= max32 ? [size] : []), ...(packedSize >= max32 ? [packedSize] : []), ...(offset >= max32 ? [offset] : [])]);
  const zip64 = size64 || offset >= max32;
  const local = Buffer.alloc(30), central = Buffer.alloc(46);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(size64 ? 45 : 20, 4); local.writeUInt16LE(0x800, 6);
  local.writeUInt16LE(method, 8); local.writeUInt16LE(0x21, 12); // Stable 1980-01-01.
  local.writeUInt32LE(checksum, 14); local.writeUInt32LE(size64 ? max32 : packedSize, 18); local.writeUInt32LE(size64 ? max32 : size, 22);
  local.writeUInt16LE(name.length, 26); local.writeUInt16LE(localExtra.length, 28);
  central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(zip64 ? 0x032d : 0x0314, 4); central.writeUInt16LE(zip64 ? 45 : 20, 6);
  central.writeUInt16LE(0x800, 8); central.writeUInt16LE(method, 10); central.writeUInt16LE(0x21, 14);
  central.writeUInt32LE(checksum, 16); central.writeUInt32LE(Math.min(packedSize, max32), 20); central.writeUInt32LE(Math.min(size, max32), 24);
  central.writeUInt16LE(name.length, 28); central.writeUInt16LE(centralExtra.length, 30);
  central.writeUInt32LE((mode << 16) >>> 0, 38); central.writeUInt32LE(Math.min(offset, max32), 42);
  return { name, local, localExtra, central, centralExtra, zip64 };
}
export function zipEndRecords(count: number, centralSize: number, centralOffset: number, entryUsesZip64 = false) {
  exactNumber(count, 'Entry count'); exactNumber(centralSize, 'Central size'); exactNumber(centralOffset, 'Central offset');
  const zip64 = entryUsesZip64 || count >= max16 || centralSize >= max32 || centralOffset >= max32;
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Math.min(count, max16), 8); end.writeUInt16LE(Math.min(count, max16), 10);
  end.writeUInt32LE(Math.min(centralSize, max32), 12); end.writeUInt32LE(Math.min(centralOffset, max32), 16);
  if (!zip64) return end;
  const extended = Buffer.alloc(56), locator = Buffer.alloc(20);
  extended.writeUInt32LE(0x06064b50, 0); extended.writeBigUInt64LE(44n, 4); extended.writeUInt16LE(0x032d, 12); extended.writeUInt16LE(45, 14);
  extended.writeBigUInt64LE(BigInt(count), 24); extended.writeBigUInt64LE(BigInt(count), 32);
  extended.writeBigUInt64LE(BigInt(centralSize), 40); extended.writeBigUInt64LE(BigInt(centralOffset), 48);
  locator.writeUInt32LE(0x07064b50, 0); locator.writeBigUInt64LE(BigInt(exactNumber(centralOffset + centralSize, 'ZIP64 end offset')), 8); locator.writeUInt32LE(1, 16);
  return Buffer.concat([extended, locator, end]);
}
/** Deterministic single-disk UTF-8 ZIP, with ZIP64 fields when needed. */
export function encodeWebZip(files: ZipFile[]) {
  zipInputBounds(files.map(file => ({ path: file.path, bytes: file.bytes.length })));
  const names = new Set<string>(), locals: Buffer[] = [], central: Buffer[] = [];
  let offset = 0, centralSize = 0, zip64 = false;
  for (const file of files) {
    if (names.has(file.path)) invalid(`Duplicate ZIP entry: ${file.path}`);
    names.add(file.path);
    const packed = file.bytes.length ? deflateRawSync(file.bytes) : Buffer.alloc(0);
    const header = zipEntryHeaders(file.path, file.bytes.length, packed.length, crc32(file.bytes), offset, file.bytes.length ? 8 : 0, file.mode);
    locals.push(header.local, header.name, header.localExtra, packed); central.push(header.central, header.name, header.centralExtra);
    offset = exactNumber(offset + header.local.length + header.name.length + header.localExtra.length + packed.length, 'Archive offset');
    centralSize = exactNumber(centralSize + header.central.length + header.name.length + header.centralExtra.length, 'Central size');
    zip64 ||= header.zip64;
  }
  return Buffer.concat([...locals, ...central, zipEndRecords(files.length, centralSize, offset, zip64)]);
}
function read64(data: Buffer, offset: number) {
  if (offset < 0 || offset + 8 > data.length) invalid('Truncated ZIP64 integer');
  const value = data.readBigUInt64LE(offset);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) invalid('ZIP64 integer cannot address this in-memory archive exactly');
  return Number(value);
}
function expand64(data: Buffer, raw: number[]) {
  const fields = raw.filter(value => value === max32).length;
  if (!fields) { if (data.length) invalid('Unexpected ZIP extra field'); return raw; }
  if (data.length !== 4 + fields * 8 || data.readUInt16LE(0) !== 1 || data.readUInt16LE(2) !== fields * 8) invalid('Missing/truncated ZIP64 extra field');
  let cursor = 4;
  return raw.map(value => { if (value !== max32) return value; const actual = read64(data, cursor); cursor += 8; return actual; });
}
/** Independently read headers/central directory and decompress every byte; no extraction. */
export function verifyWebZip(archive: Buffer, expectedFiles: { path: string; bytes: number; sha256: string }[]) {
  const expected = new Map(expectedFiles.map(file => [file.path, file])), seen = new Set<string>();
  if (expected.size !== expectedFiles.length) invalid('Duplicate expected entry');
  if (archive.length < 22) invalid('Truncated archive');
  const end = archive.length - 22;
  if (archive.readUInt32LE(end) !== 0x06054b50 || archive.readUInt16LE(end + 20) !== 0) invalid('Missing canonical end record');
  if (archive.readUInt16LE(end + 4) || archive.readUInt16LE(end + 6)) invalid('Split archives are unsupported');
  const standardCount = archive.readUInt16LE(end + 10), standardLength = archive.readUInt32LE(end + 12), standardStart = archive.readUInt32LE(end + 16);
  if (standardCount !== archive.readUInt16LE(end + 8)) invalid('Central directory counts disagree');
  let count = standardCount, length = standardLength, start = standardStart, centralEnd = end;
  let zip64 = end >= 20 && archive.readUInt32LE(end - 20) === 0x07064b50;
  if (zip64) {
    const locator = end - 20;
    if (archive.readUInt32LE(locator + 4) !== 0 || archive.readUInt32LE(locator + 16) !== 1) invalid('Invalid ZIP64 locator disks');
    const at = read64(archive, locator + 8);
    if (at + 56 !== locator || at < 0 || archive.readUInt32LE(at) !== 0x06064b50 || read64(archive, at + 4) !== 44) invalid('Invalid ZIP64 end record bounds/size');
    if (archive.readUInt16LE(at + 14) !== 45 || archive.readUInt32LE(at + 16) || archive.readUInt32LE(at + 20)) invalid('Invalid ZIP64 end version/disks');
    count = read64(archive, at + 32); length = read64(archive, at + 40); start = read64(archive, at + 48); centralEnd = at;
    if (count !== read64(archive, at + 24) || (standardCount !== max16 && standardCount !== count) ||
      (standardLength !== max32 && standardLength !== length) || (standardStart !== max32 && standardStart !== start)) invalid('ZIP64 and standard ZIP end fields disagree');
  } else if (standardCount === max16 || standardLength === max32 || standardStart === max32) invalid('Missing ZIP64 end record');
  if (count !== expectedFiles.length || start + length !== centralEnd || start < 0 || start > centralEnd) invalid('Central directory count or boundary mismatch');
  let at = start, localEnd = 0;
  const entries: { path: string; bytes: number; sha256: string; crc32: number }[] = [];
  for (let index = 0; index < count; index++) {
    if (at + 46 > centralEnd || archive.readUInt32LE(at) !== 0x02014b50) invalid('Truncated or invalid central entry');
    const flag = archive.readUInt16LE(at + 8), method = archive.readUInt16LE(at + 10), checksum = archive.readUInt32LE(at + 16);
    const nameSize = archive.readUInt16LE(at + 28), extraSize = archive.readUInt16LE(at + 30), comment = archive.readUInt16LE(at + 32);
    if (flag !== 0x800 || ![0, 8].includes(method) || comment || archive.readUInt16LE(at + 34)) invalid('Unexpected ZIP encoding/method/extra fields');
    const next = at + 46 + nameSize + extraSize;
    if (next > centralEnd) invalid('Invalid central name/extra bounds');
    const [size, packed, offset] = expand64(archive.subarray(at + 46 + nameSize, next), [archive.readUInt32LE(at + 24), archive.readUInt32LE(at + 20), archive.readUInt32LE(at + 42)]) as [number, number, number];
    if (archive.readUInt16LE(at + 6) !== (extraSize ? 45 : 20)) invalid('Invalid central ZIP64 version');
    if (offset !== localEnd || offset + 30 > start) invalid('Invalid entry bounds');
    let name: string;
    try { name = new TextDecoder('utf-8', { fatal: true }).decode(archive.subarray(at + 46, at + 46 + nameSize)); }
    catch { return invalid('Invalid UTF-8 entry name'); }
    zipName(name);
    const expectedFile = expected.get(name);
    if (!expectedFile || seen.has(name) || size !== expectedFile.bytes) invalid(`Unexpected/duplicate entry or size: ${name}`);
    seen.add(name);
    const localExtraSize = archive.readUInt16LE(offset + 28), extraStart = offset + 30 + nameSize, dataStart = extraStart + localExtraSize, dataEnd = dataStart + packed;
    if (dataStart > start || dataEnd > start) invalid(`Invalid local ZIP64 extra/data bounds: ${name}`);
    const [localSize, localPacked] = expand64(archive.subarray(extraStart, dataStart), [archive.readUInt32LE(offset + 22), archive.readUInt32LE(offset + 18)]);
    if (archive.readUInt32LE(offset) !== 0x04034b50 || archive.readUInt16LE(offset + 4) !== (localExtraSize ? 45 : 20) || archive.readUInt16LE(offset + 6) !== flag || archive.readUInt16LE(offset + 8) !== method ||
      archive.readUInt32LE(offset + 14) !== checksum || localSize !== size || localPacked !== packed || archive.readUInt16LE(offset + 26) !== nameSize) invalid(`Local/central metadata mismatch: ${name}`);
    if (!archive.subarray(offset + 30, extraStart).equals(archive.subarray(at + 46, at + 46 + nameSize))) invalid(`Local/central name mismatch: ${name}`);
    zip64 ||= extraSize > 0 || localExtraSize > 0;
    let content: Buffer;
    try { content = method === 8 ? inflateRawSync(archive.subarray(dataStart, dataEnd), { maxOutputLength: Math.max(1, size) }) : archive.subarray(dataStart, dataEnd); }
    catch { return invalid(`Cannot inflate ${name}`); }
    const sha256 = hash(content);
    if (content.length !== size || crc32(content) !== checksum || sha256 !== expectedFile.sha256) invalid(`Content/CRC mismatch: ${name}`);
    entries.push({ path: name, bytes: content.length, sha256, crc32: checksum });
    localEnd = dataEnd; at = next;
  }
  if (at !== centralEnd || localEnd !== start) invalid('Unexpected archive data outside listed entries');
  return { entries, count: entries.length, indexAtTop: seen.has('index.html'), contentsVerified: true, format: zip64 ? 'ZIP64' : 'ZIP32' };
}
export function itchLimitRows(files: { path: string; bytes: number }[]): Row[] {
  const total = files.reduce((sum, file) => sum + file.bytes, 0), largest = files.reduce((best, file) => file.bytes > best.bytes ? file : best, { path: '', bytes: 0 });
  const within = (n: number, limit: number) => n <= limit ? 'within' : 'over';
  return [['files', String(files.length), String(sourceLimits.files), within(files.length, sourceLimits.files)],
    ['unpacked', String(total), String(sourceLimits.unpackedBytes), within(total, sourceLimits.unpackedBytes)],
    ['largest', String(largest.bytes), String(sourceLimits.singleFileBytes), within(largest.bytes, sourceLimits.singleFileBytes), largest.path]];
}
async function info(path: string) {
  try { return await lstat(path); } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
export async function planItchZip(projectInput: string, options: ItchZipOptions = {}) {
  const project = await realpath(projectInput), dist = options.dist ?? 'dist', output = options.output ?? `${basename(project)}-web.zip`;
  const folder = await safePath(project, dist), target = await safePath(project, output);
  if (target === folder || output.startsWith(`${dist}/`)) throw new ForgeError('INVALID_ARGUMENT', 'ZIP output must be outside its build directory');
  const plan: InstallPlan = { project, version: metadata.version, changes: [] }, rows: Row[] = [];
  const limits = { source: 'retained itch-zip.sh thresholds; not a current platform guarantee', ...sourceLimits };
  const files: { path: string; bytes: number; sha256: string; mode: number }[] = [];
  let reason: string | undefined, zipBytes = 0, archiveHash: string | null = null;
  const folderInfo = await info(folder);
  rows.push(['dist', dist, folderInfo?.isDirectory() ? 'present' : 'absent']);
  if (!folderInfo?.isDirectory()) reason = `No build folder ${dist}; build the game first`;
  else {
    const index = await info(await safePath(project, `${dist}/index.html`));
    rows.push(['top', 'index.html', index?.isFile() ? 'present' : 'absent']);
    if (!index?.isFile()) reason = `No index.html directly in ${dist}`;
  }
  if (!reason) {
    const listing: { path: string; bytes: number; mode: number }[] = [];
    async function walk(relative: string) {
      const path = relative ? `${dist}/${relative}` : dist;
      for (const entry of (await readdir(await safePath(project, path), { withFileTypes: true })).sort((a, b) => Buffer.compare(Buffer.from(a.name), Buffer.from(b.name)))) {
        const child = relative ? `${relative}/${entry.name}` : entry.name;
        const absolute = await safePath(project, `${dist}/${child}`);
        if (entry.isDirectory()) await walk(child);
        else if (entry.isFile()) { const details = await lstat(absolute); listing.push({ path: child, bytes: details.size, mode: details.mode }); }
        else throw new ForgeError('UNSAFE_PATH', `Only regular build files can be archived: ${dist}/${child}`, 4);
      }
    }
    await walk(''); listing.sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path))); rows.push(...itchLimitRows(listing));
    try {
      zipInputBounds(listing);
      const buffers: ZipFile[] = [];
      for (const file of listing) {
        const bytes = await readFile(await safePath(project, `${dist}/${file.path}`));
        if (bytes.length !== file.bytes) throw new ForgeError('FILE_CONFLICT', `Build file changed while reading: ${file.path}`, 4);
        buffers.push({ path: file.path, bytes, mode: file.mode }); files.push({ ...file, sha256: hash(bytes) });
      }
      const archive = encodeWebZip(buffers); verifyWebZip(archive, files);
      zipBytes = archive.length; archiveHash = hash(archive);
      const before = await readText(target, 'base64');
      // Guard source bytes under the same transaction lock without modifying them.
      for (const file of buffers) { const before = file.bytes.toString('base64'); plan.changes.push({ path: `${dist}/${file.path}`, before, after: before, encoding: 'base64' }); }
      plan.changes.push({ path: output, before, after: archive.toString('base64'), encoding: 'base64' });
      rows.push(['tool', 'node', 'node:zlib deflateRaw/crc32; ZIP32/ZIP64'], ['zip', output, String(zipBytes)], ['entries', String(files.length), 'yes']);
    } catch (error) {
      if (!(error instanceof ForgeError) || error.exitCode !== 3) throw error;
      reason = error.message;
    }
  }
  if (reason) rows.push(['not_assessed', reason]);
  return { plan, rows, files, limits, output, dist, zipBytes, archiveHash, reason, exitCode: reason ? 3 : 0,
    planHash: hash(JSON.stringify({ plan, files, dist, output })), qualityAssessed: false };
}
export async function exportItchZip(projectInput: string, options: ItchZipOptions, dryRun: boolean, expectPlan?: string) {
  const result = await planItchZip(projectInput, options);
  const { plan, ...data } = result;
  let readback: ReturnType<typeof verifyWebZip> | null = null;
  if (!dryRun && !result.exitCode) {
    if (!expectPlan || !/^[a-f0-9]{64}$/.test(expectPlan)) throw new ForgeError('INVALID_ARGUMENT', 'Preview with --dry-run, then use --expect-plan <planHash>');
    if (expectPlan !== result.planHash) throw new ForgeError('FILE_CONFLICT', 'Build files or ZIP destination changed since preview', 4);
    await applyInstall(plan);
    const actual = await readFile(await safePath(plan.project, result.output));
    if (hash(actual) !== result.archiveHash) invalid('Written archive differs from the reviewed ZIP bytes');
    readback = verifyWebZip(actual, result.files);
    if (!readback.indexAtTop) invalid('Written archive has no top-level index.html');
  }
  const outputs = plan.changes.filter(change => change.before !== change.after);
  return { ...describePlan({ ...plan, changes: outputs }), ...data, dryRun, readback,
    wrote: !dryRun && !result.exitCode ? outputs.map(change => change.path) : [],
    assessment: result.exitCode ? 'not_assessed' : dryRun ? 'archive bytes verified in memory; no file written' : 'written ZIP read back and every file verified' };
}
