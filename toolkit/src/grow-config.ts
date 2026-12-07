import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { configLiteral } from './prototype-tune.js';
import { runProcess } from './process.js';

export interface ConfigLoss { key: string; reason: string }
interface Description { entries: number | null; sliders: number | null; lost: ConfigLoss[]; json: string | null }
/** Self-contained because the explicit evaluator runs this same inspection in its child process. */
function describeConfiguration(value: unknown, objectPrototype: object = Object.prototype): Description {
  const lost: ConfigLoss[] = [], active = new Set<object>();
  const fail = (key: string, reason: string) => { lost.push({ key, reason }); };
  const plain = (v: object) => Object.getPrototypeOf(v) === null || Object.getPrototypeOf(v) === objectPrototype;
  function inspect(v: unknown, key: string) {
    if (v === undefined) { fail(key, 'undefined'); return; }
    if (typeof v === 'function') { fail(key, 'a function'); return; }
    if (typeof v === 'number' && (!Number.isFinite(v) || Object.is(v, -0))) { fail(key, Object.is(v, -0) ? 'negative zero loses its sign in JSON' : 'not a finite number'); return; }
    if (typeof v === 'symbol' || typeof v === 'bigint') { fail(key, `${typeof v} is not JSON data`); return; }
    if (v === null || typeof v !== 'object') return;
    if (active.has(v)) { fail(key, 'cyclic object'); return; }
    if (!Array.isArray(v) && !plain(v)) { fail(key, 'non-plain object loses its runtime type in JSON'); return; }
    active.add(v);
    const keys = Reflect.ownKeys(v);
    for (const field of keys) {
      if (Array.isArray(v) && field === 'length') continue;
      if (typeof field === 'symbol') { fail(key, 'symbol property is omitted by JSON'); continue; }
      const path = `${key}.${field}`, descriptor = Object.getOwnPropertyDescriptor(v, field)!;
      if (descriptor.get || descriptor.set) { fail(path, 'accessor property requires runtime behavior'); continue; }
      if (!descriptor.enumerable || Array.isArray(v) && !/^(0|[1-9][0-9]*)$/.test(field)) { fail(path, 'property is omitted by JSON'); continue; }
      inspect(descriptor.value, path);
    }
    if (Array.isArray(v)) for (let i = 0; i < v.length; i++) if (!Object.hasOwn(v, i)) fail(`${key}.${i}`, 'array hole becomes null in JSON');
    active.delete(v);
  }
  if (!value || typeof value !== 'object' || Array.isArray(value) || !plain(value)) return { entries: null, sliders: null, lost: [{ key: 'window.CONFIG', reason: 'Expected a plain configuration object' }], json: null };
  const keys = Object.keys(value), records = value as Record<string, unknown>, four = ['value', 'min', 'max', 'step'];
  const slider = (v: unknown) => v !== null && typeof v === 'object' && four.every(key => typeof Object.getOwnPropertyDescriptor(v, key)?.value === 'number');
  let sliders = 0;
  for (const key of keys) { const descriptor = Object.getOwnPropertyDescriptor(value, key)!; if ('value' in descriptor && slider(descriptor.value)) sliders++; }
  inspect(value, 'window.CONFIG');
  if (lost.length) return { entries: keys.length, sliders, lost, json: null };
  const lines = keys.map((key, i) => {
    const v = records[key], body = slider(v) ? '{ ' + four.concat(Object.keys(v as object).filter(k => !four.includes(k)))
      .map(k => `${JSON.stringify(k)}: ${JSON.stringify((v as Record<string, unknown>)[k])}`).join(', ') + ' }' : JSON.stringify(v);
    return `  ${JSON.stringify(key)}: ${body}${i < keys.length - 1 ? ',' : ''}`;
  });
  return { entries: keys.length, sliders, lost, json: `{\n${lines.join('\n')}\n}\n` };
}
function literalValue(node: ReturnType<typeof configLiteral>): unknown {
  if (node.fields) {
    const result: Record<string, unknown> = Object.create(null);
    for (const [key, value] of node.fields) {
      if (key === '__proto__') throw new Error('A JavaScript __proto__ initializer requires explicit semantic review');
      result[key] = literalValue(value);
    }
    return result;
  }
  return node.items ? node.items.map(literalValue) : node.value;
}

/** Source comments inside CONFIG become notes; strings containing // remain data. */
export function growthConfigNotes(source: string, prototype: string) {
  const lines = source.replaceAll('\r', '').split('\n'), notes: string[] = [];
  let inside = false, quote = '', block = false;
  for (const line of lines) {
    if (!inside) { if (/window\s*\.\s*CONFIG\s*=/.test(line)) inside = true; continue; }
    if (/^\};?\s*$/.test(line) && !quote && !block) break;
    if (!line.trim() && !quote && !block) { notes.push(''); continue; }
    for (let i = 0; i < line.length; i++) {
      const c = line[i]!;
      if (block) { const end = line.indexOf('*/', i); notes.push(line.slice(i, end < 0 ? undefined : end).replace(/^\s*\*?\s?/, '')); if (end < 0) break; block = false; i = end + 1; continue; }
      if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
      if (['"', "'", '`'].includes(c)) { quote = c; continue; }
      if (line.startsWith('//', i) || line.startsWith('/*', i)) {
        const prefix = line.slice(0, i), key = /^\s*["']?([A-Za-z_$][\w$]*)["']?\s*:/.exec(prefix)?.[1];
        if (line.startsWith('//', i)) { notes.push(`${key ? `- \`${key}\`: ` : ''}${line.slice(i + 2).trimStart()}`); break; }
        block = true; i++;
      }
    }
  }
  return [`# The values' notes`, '', `What \`${prototype}/config.js\` said beside its values, kept here because \`data/config.json\``,
    'holds no comments. The values themselves are in `data/config.json`.', '', ...notes].join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

export async function convertGrowthConfig(source: string, prototype: string, evaluateConfig = false, dryRun = false) {
  let evaluationPlanned = false;
  let result: Description, method: 'literal' | 'evaluated' = 'literal', reason: string | null = null;
  try { result = describeConfiguration(literalValue(configLiteral(source, false))); }
  catch (error) {
    reason = (error as Error).message;
    if (!evaluateConfig) result = { entries: null, sliders: null, lost: [{ key: 'window.CONFIG', reason: `Not statically determined: ${reason}; explicit --evaluate-config is required to run configuration code` }], json: null };
    else if (dryRun) { evaluationPlanned = true; result = { entries: null, sliders: null, lost: [], json: null }; }
    else {
      method = 'evaluated';
      const temporary = await mkdtemp(join(tmpdir(), 'game-studio-config-'));
      try {
        const file = join(temporary, 'config.js'); await writeFile(file, source, { flag: 'wx' });
        const program = `const fs=require('node:fs'),vm=require('node:vm');\ntry { const box={window:{}};box.globalThis=box;vm.createContext(box);vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),box,{filename:'config.js',timeout:2000});\nconst inspect=${describeConfiguration.toString()};process.stdout.write(JSON.stringify(inspect(box.window.CONFIG,vm.runInContext('Object.prototype',box))));\n} catch(error) {process.stdout.write(JSON.stringify({entries:null,sliders:null,lost:[{key:'window.CONFIG',reason:error.message}],json:null}));}`;
        const execution = await runProcess(process.execPath, ['--input-type=commonjs', '-e', program, file], { cwd: temporary, timeoutMs: 3500 });
        if (execution.exitCode !== 0) throw new Error(`Configuration evaluator exited ${execution.exitCode}: ${execution.stderr.trim()}`);
        const value: unknown = JSON.parse(execution.stdout);
        if (!value || typeof value !== 'object' || !Array.isArray((value as Description).lost)) throw new Error('Evaluator returned no complete configuration observation');
        result = value as Description;
      } catch (error) { result = { entries: null, sliders: null, lost: [{ key: 'window.CONFIG', reason: (error as Error).message }], json: null }; }
      finally { await rm(temporary, { recursive: true, force: true }); }
    }
  }
  return { ...result, method, evaluationPlanned, status: result.json === null ? 'not_assessed' as const : 'converted' as const,
    config_lost: result.lost, notes: growthConfigNotes(source, prototype),
    warnings: method === 'evaluated' ? ['Configuration code was explicitly executed in a separate Node process with a 2-second VM limit and process timeout. Node VM is not a security sandbox.'] : [],
    reason: evaluationPlanned ? 'Explicit configuration evaluation is planned but was not run during dry-run' : result.json === null ? result.lost.map(item => `${item.key}: ${item.reason}`).join('; ') : null };
}
