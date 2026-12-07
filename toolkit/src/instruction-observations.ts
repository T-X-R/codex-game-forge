import { lstat, readdir, readFile } from 'node:fs/promises';
import { parseDocument } from 'yaml';
import { parse as parseToml } from 'smol-toml';
import { canonicalRoot, safePath } from './files.js';
import { StudioError } from './contract.js';
import { validateSkill, validateRole } from './content-check.js';
export { observeCompatibility } from './instruction-compat.js';

export interface Unassessed { path: string; reason: string }
export interface InstructionFile { path: string; text: string }
export interface ObservationScope { role?: string; skill?: string }
export const byteOrder = (a: string, b: string) => Buffer.compare(Buffer.from(a), Buffer.from(b));
export const linesOf = (text: string) => text.replaceAll('\r\n', '\n').split('\n').slice(0, text.endsWith('\n') ? -1 : undefined);
export function selector(value?: string) {
  if (value !== undefined && !/^[a-z0-9][a-z0-9-]*$/.test(value)) throw new StudioError('INVALID_ARGUMENT', 'Select one concrete folder/role name or all');
  return value === 'all' ? undefined : value;
}
export function scopeOptions(options: ObservationScope) {
  const role = selector(options.role), skill = selector(options.skill);
  if (role && skill) throw new StudioError('INVALID_ARGUMENT', 'Select a role or a Skill, not both');
  return { role, skill };
}
/** Public project files only, without following symlinks. Every failed read is retained. */
export class InstructionReader {
  unassessed: Unassessed[] = [];
  readFiles = new Map<string, InstructionFile>();
  constructor(readonly root: string) {}
  note(path: string, reason: string) { if (!this.unassessed.some(item => item.path === path && item.reason === reason)) this.unassessed.push({ path, reason }); }
  async children(path: string, required = false) {
    try { return (await readdir(path ? await safePath(this.root, path) : this.root, { withFileTypes: true })).sort((a, b) => byteOrder(a.name, b.name)); }
    catch (error) { if (required || (error as NodeJS.ErrnoException).code !== 'ENOENT') this.note(path, error instanceof Error ? error.message : String(error)); return []; }
  }
  async read(path: string, required = true): Promise<InstructionFile | null> {
    if (this.readFiles.has(path)) return this.readFiles.get(path)!;
    try {
      const absolute = await safePath(this.root, path), info = await lstat(absolute);
      if (!info.isFile()) throw new Error('Not a regular file');
      if (info.size > 8 * 1024 * 1024) throw new Error('Instruction exceeds 8 MiB bounded read');
      const file = { path, text: new TextDecoder('utf-8', { fatal: true }).decode(await readFile(absolute)) };
      this.readFiles.set(path, file); return file;
    } catch (error) { if (required || (error as NodeJS.ErrnoException).code !== 'ENOENT') this.note(path, error instanceof Error ? error.message : String(error)); return null; }
  }
  async markdown(path: string): Promise<InstructionFile[]> {
    const files: InstructionFile[] = [];
    for (const entry of await this.children(path)) {
      const next = `${path}/${entry.name}`;
      if (entry.isSymbolicLink()) { this.note(next, 'Symbolic link not followed'); continue; }
      if (entry.isDirectory()) files.push(...await this.markdown(next));
      else if (entry.isFile() && entry.name.endsWith('.md')) { const file = await this.read(next); if (file) files.push(file); }
    }
    return files;
  }
  report() { return { readFiles: [...this.readFiles.values()].map(file => ({ path: file.path, lines: linesOf(file.text).length })),
    filesRead: this.readFiles.size, unassessed: this.unassessed, complete: this.unassessed.length === 0, qualityAssessed: false as const, behaviorVerified: false as const }; }
}
export async function instructionTrees(reader: InstructionReader) {
  await reader.children('', true);
  const skills = new Map<string, string>(), roles = new Map<string, string>();
  for (const entry of await reader.children('.agents/skills')) {
    const path = `.agents/skills/${entry.name}`;
    if (entry.isSymbolicLink()) reader.note(path, 'Symbolic link not followed');
    else if (entry.isDirectory()) skills.set(entry.name, path);
  }
  for (const entry of await reader.children('.codex/agents')) {
    const path = `.codex/agents/${entry.name}`;
    if (entry.isSymbolicLink()) reader.note(path, 'Symbolic link not followed');
    else if (entry.isFile() && entry.name.endsWith('.toml')) roles.set(entry.name.slice(0, -5), path);
  }
  return { skills, roles };
}
export function skillMetadata(text: string, name: string) {
  const checked = validateSkill(text, name), match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  let fields: Record<string, unknown> = {}, state = text.startsWith('---\n') || text.startsWith('---\r\n') ? 'unclosed' : 'missing';
  let body = text, bodyStart = 1;
  if (match) {
    body = text.slice(match[0].length); bodyStart = match[0].split('\n').length;
    try {
      const parsed = parseDocument(match[1]!, { uniqueKeys: true });
      if (parsed.errors.length) throw new Error('Invalid YAML');
      const value: unknown = parsed.toJS({ maxAliasCount: 20 });
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected mapping');
      fields = value as Record<string, unknown>; state = 'parsed';
    } catch { state = 'invalid'; }
  }
  return { state, fields, body, bodyStart, issues: checked.issues,
    required: ['name', 'description'], missing: ['name', 'description'].filter(key => typeof fields[key] !== 'string' || !String(fields[key]).trim()),
    nameMatch: fields.name === name, keys: Object.keys(fields) };
}
export function fencedLines(lines: string[]) {
  let fence = '', length = 0;
  return lines.map(line => {
    const open = /^\s*(`{3,}|~{3,})/.exec(line);
    if (open) {
      if (!fence) { fence = open[1]![0]!; length = open[1]!.length; }
      else if (open[1]![0] === fence && open[1]!.length >= length && /^\s*(`+|~+)\s*$/.test(line)) fence = '';
      return true;
    }
    return !!fence;
  });
}
const fieldList = (value: unknown): string[] => Array.isArray(value) ? value.map(String) : typeof value === 'string' ? value.replace(/^\[|\]$/g, '').split(/,(?![^()]*\))/).map(item => item.trim().replace(/^["']|["']$/g, '')).filter(Boolean) : [];
const occurrence = (text: string, word: string) => text.split(word).length - 1;
const words = ['PASS', 'FAIL', 'CONCERNS', 'APPROVED', 'BLOCKED', 'COMPLETE', 'READY', 'COMPLIANT', 'NON-COMPLIANT', 'PROCEED', 'PIVOT', 'KILL', 'GO', 'NO-GO', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
const wordCount = (text: string, word: string) => [...text.matchAll(new RegExp(`(?<![A-Za-z0-9_-])${word}(?![A-Za-z0-9_-])`, 'g'))].length;
const nextCount = (text: string) => ['next step', 'recommended next', 'follow-up', 'follow up', 'after this'].reduce((sum, phrase) => sum + occurrence(text.toLowerCase(), phrase), 0);
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function namedSkills(text: string, names: string[]) {
  return names.filter(name => new RegExp(`(?:\\$|(?<![A-Za-z0-9_/.~-])/|\\b)${escape(name)}(?![A-Za-z0-9_-])`).test(text)).sort(byteOrder);
}
export async function observeSkillInstructions(rootInput: string, options: { skill?: string } = {}) {
  const root = await canonicalRoot(rootInput), reader = new InstructionReader(root), selected = selector(options.skill);
  const trees = await instructionTrees(reader), names = selected ? [selected] : [...trees.skills.keys()];
  if (!names.length) reader.note('.agents/skills', 'No Skill folders discovered');
  const skills = [];
  for (const name of names) {
    const folder = trees.skills.get(name) ?? `.agents/skills/${name}`, path = `${folder}/SKILL.md`;
    const entry = await reader.read(path);
    if (!entry) continue;
    const metadata = skillMetadata(entry.text, name);
    const all = await reader.markdown(folder), references = all.filter(file => file.path !== path);
    const files = [entry, ...references], headings: { path: string; line: number; text: string }[] = [];
    const argHeadings: typeof headings = [], locations: { path: string; line: number; skills: string[] }[] = [];
    let text = '', bodyText = '', entryLast = '', entryLastSection = '';
    for (const file of files) {
      text += file.text + '\n';
      const body = file.path === path ? metadata.body : file.text, offset = file.path === path ? metadata.bodyStart - 1 : 0;
      bodyText += body + '\n'; const lines = linesOf(body), fenced = fencedLines(lines);
      for (const [index, line] of lines.entries()) {
        if (!fenced[index] && line.startsWith('## ')) {
          const heading = { path: file.path, line: index + offset + 1, text: line.slice(3).trim() }; headings.push(heading);
          if (/[Aa]rgument|Parse/.test(heading.text)) argHeadings.push(heading);
          if (file.path === path) { entryLastSection = heading.text; entryLast = lines.slice(index).join('\n'); }
        }
        const named = namedSkills(line, [...trees.skills.keys()]);
        if (named.length) locations.push({ path: file.path, line: index + offset + 1, skills: named });
      }
    }
    const h2 = [...new Set(headings.map(heading => heading.text))], lower = bodyText.toLowerCase();
    const verdictWords = Object.fromEntries(words.map(word => [word, wordCount(text, word)]));
    skills.push({ name, path, filesRead: files.length, lines: files.reduce((sum, file) => sum + linesOf(file.text).length, 0),
      metadata: { state: metadata.state, fields: metadata.fields, issues: metadata.issues, required: metadata.required, missing: metadata.missing, nameMatch: metadata.nameMatch, keys: metadata.keys },
      structure: { phaseCount: h2.filter(heading => /^Phase [0-9]|^[0-9]+\./.test(heading)).length, h2Distinct: h2.length, h2Total: headings.length, headings },
      verdictWords, assessmentWords: ['review', 'audit', 'check', 'gate', 'ready', 'readiness', 'validate', 'assess'].filter(word => wordCount(String(metadata.fields.description ?? '').toLowerCase(), word)),
      authorizationMarkers: { mayIWrite: occurrence(lower, 'may i write'), beforeWriting: occurrence(lower, 'before writing'), approval: occurrence(lower, 'approval'),
        askWriteLines: linesOf(lower).filter(line => /(^|[^a-z])ask/.test(line) && /(^|[^a-z])writ/.test(line)).length,
        legacyWriteTools: ['Write', 'Edit'].filter(tool => wordCount(String(metadata.fields['allowed-tools'] ?? ''), tool)) },
      handoff: { entrypointLastSection: entryLastSection || null, entrypointSkills: namedSkills(entryLast, [...trees.skills.keys()]),
        allSkills: [...new Set(locations.flatMap(item => item.skills))].sort(byteOrder), locations,
        allNextPhrases: nextCount(bodyText), entrypointLastNextPhrases: nextCount(entryLast) },
      context: { legacyFork: metadata.fields.context === 'fork', nativeRoles: 'Inherited host settings; semantic context fit not assessed' },
      arguments: { legacyHint: metadata.fields['argument-hint'] ?? null, headings: argHeadings,
        positionalSubstitutions: [...bodyText.matchAll(/\$ARGUMENTS\b|(?<![\w$\\])\$\d\b/g)].length } });
  }
  return { project: root, scope: selected ? { skill: selected } : { all: true }, discovered: names.length, checked: skills.length, skills,
    method: 'Native metadata and whole-Skill Markdown observations; seven semantic scores remain with the Skill reviewer.', ...reader.report() };
}

const stopwords = new Set('about after also among and any are been before being between both but can could each for from has have how into its like more most must not off one only other over own same should such than that the their them then there these they this those through under use used uses using via what when where which while who will with within without your'.split(' '));
const descriptionWords = (text: string) => new Set((text.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter(word => !stopwords.has(word)));
const asksUser = /AskUserQuestion|\bask(?:ing)? (?:the )?user\b|\bask(?:ing)? (?:the user |them )?(?:clarifying |architecture |design |follow-up )?questions?\b|\bMay I (?:write|create|edit|save|update|proceed|delete)\b|\bwait(?:ing)? for (?:the user|approval|confirmation|their)\b|\b(?:get|seek|obtain|request) (?:user |explicit )?(?:approval|sign-off|confirmation)\b|\bconfirm with the user\b/i;
const noTool = /AskUserQuestion`? is not\b|\bno (?:question tool|`?AskUserQuestion`?)\b|\bwithout (?:a question tool|`?AskUserQuestion`?)/i;
const cue = /\bspawn|\bsub-?agents?\b|`Agent`|\bAgent tool\b|\bsubagent_type\b|\bdelegat|\bhand (?:it|this|them|each|the [\w-]+) (?:\w+ )?to\b|\bbrief\b/i;
const markerPatterns = {
  objective: /\bask (?:them|it|each)\b|\bto (?:review|check|write|design|draft|produce|validate|assess|evaluate|audit|analy[sz]e|create|implement|identify|find)\b|\bgoal\b|\bobjective\b/gi,
  output: /\breturn\b|\boutput\b|\breport\b|\bformat\b|\bwrite (?:your|the|its) [\w ]{0,20}to\b/gi,
  sources: /`[\w.-]+\/[\w./*-]+`|\bread\b|\bpass\b|\binputs?\b|\bsources?\b/gi,
  boundaries: /\bdo not\b|\bdon't\b|\bnever\b|\bonly\b|\bmust not\b/gi,
  recheck: /\bre-?check|\bre-?verify|\bdouble-check|\bsecond opinion\b|\bverify (?:your|the|its) own\b/gi,
};
export async function observeAgentInstructions(rootInput: string, options: ObservationScope = {}) {
  const root = await canonicalRoot(rootInput), reader = new InstructionReader(root), selected = scopeOptions(options);
  const trees = await instructionTrees(reader), records = [];
  if (!trees.roles.size) reader.note('.codex/agents', 'No native role files discovered');
  if (selected.role && !trees.roles.has(selected.role)) reader.note(`.codex/agents/${selected.role}.toml`, 'Selected role does not exist');
  if (selected.skill && !trees.skills.has(selected.skill)) reader.note(`.agents/skills/${selected.skill}/SKILL.md`, 'Selected Skill does not exist');
  for (const [name, path] of trees.roles) {
    const file = await reader.read(path); if (!file) continue;
    const validation = validateRole(file.text, name), notes: { kind: string; line?: number; detail: string }[] = validation.issues.map(issue => ({ kind: 'metadata', detail: `${issue.code}: ${issue.message}` }));
    let fields: Record<string, unknown> = {}, state = 'parsed';
    try { fields = parseToml(file.text); } catch { state = 'invalid'; reader.note(path, 'Role metadata could not be parsed'); }
    const body = typeof fields.developer_instructions === 'string' ? fields.developer_instructions : '';
    const physical = linesOf(file.text), start = physical.findIndex(line => /^developer_instructions\s*=/.test(line));
    const opening = start >= 0 ? /^developer_instructions\s*=\s*(?:'''|""")(.*)$/.exec(physical[start]!) : null;
    for (const [index, line] of linesOf(body).entries()) if (asksUser.test(line) && !noTool.test(line)) {
      notes.push({ kind: 'asks-user', line: opening ? start + index + 1 + (opening[1] === '' ? 1 : 0) : start + 1, detail: line.trim().slice(0, 120) });
    }
    for (const key of ['tools', 'disallowedTools', 'memory', 'skills', 'model', 'effort', 'maxTurns']) if (Object.hasOwn(fields, key)) {
      notes.push({ kind: 'host-setting', detail: `${key} is present; this toolkit's native role profile does not grant Claude semantics to it.` });
    }
    const tools = fieldList(fields.tools), disallowed = fieldList(fields.disallowedTools), named = fieldList(fields.skills);
    const declaredSkills = [];
    for (const skill of named) {
      const folder = trees.skills.get(skill), entry = folder ? await reader.read(`${folder}/SKILL.md`) : null;
      const legacyDisabled = entry ? skillMetadata(entry.text, skill).fields['disable-model-invocation'] === true : null;
      let allowImplicitInvocation: boolean | null = null;
      if (folder) {
        const policy = await reader.read(`${folder}/agents/openai.yaml`, false);
        if (policy) try {
          const document = parseDocument(policy.text, { uniqueKeys: true });
          if (document.errors.length) throw new Error('Invalid YAML');
          const value = document.toJS({ maxAliasCount: 20 });
          if (typeof value?.policy?.allow_implicit_invocation === 'boolean') allowImplicitInvocation = value.policy.allow_implicit_invocation;
        } catch { reader.note(policy.path, 'Skill invocation metadata could not be parsed'); }
      }
      declaredSkills.push({ name: skill, exists: !!entry, legacyDisabled, allowImplicitInvocation, automaticallyPreloaded: false });
      if (!entry || legacyDisabled || allowImplicitInvocation === false) notes.push({ kind: 'declared-skill', detail: `${skill}: ${!entry ? 'missing entrypoint' : legacyDisabled ? 'legacy disable-model-invocation is true' : 'allow_implicit_invocation is false'}; the role skills field does not auto-preload native Skills.` });
    }
    const legacyMetadata = { tools, typedAgents: tools.filter(value => /^Agent\s*\(/.test(value)), disallowed,
      scopedDisallowed: disallowed.filter(value => value.includes('(')), memory: fields.memory ?? null,
      memoryToolsNotListed: fields.memory && tools.length ? ['Read', 'Write', 'Edit'].filter(value => !tools.includes(value)) : [],
      declaredSkills, model: fields.model ?? null, effort: fields.effort ?? null, maxTurns: fields.maxTurns ?? null,
      effectiveToolGrantsAssessed: false };
    records.push({ name, path, state, description: typeof fields.description === 'string' ? fields.description : '',
      keys: Object.keys(fields), legacyMetadata, inheritedModelAndPermissions: !['model', 'tools', 'disallowedTools', 'sandbox_mode', 'approval_policy'].some(key => Object.hasOwn(fields, key)), notes });
  }
  const population = records.length, commonLimit = Math.max(2, Math.trunc(population * 0.25)), frequencies = new Map<string, number>();
  const sets = new Map(records.map(record => [record.name, descriptionWords(record.description)]));
  for (const set of sets.values()) for (const word of set) frequencies.set(word, (frequencies.get(word) ?? 0) + 1);
  const commonWords = [...frequencies].filter(([, count]) => count > commonLimit).map(([word]) => word).sort(byteOrder);
  for (const set of sets.values()) for (const word of commonWords) set.delete(word);
  const names = [...sets.keys()].sort(byteOrder), pairs = [];
  for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) {
    const left = sets.get(names[a]!)!, right = sets.get(names[b]!)!, union = new Set([...left, ...right]);
    const shared = [...left].filter(word => right.has(word)).sort(byteOrder), jaccard = union.size ? shared.length / union.size : 0;
    if (union.size && jaccard >= 0.12 && (!selected.role || names[a] === selected.role || names[b] === selected.role)) pairs.push({ a: names[a]!, b: names[b]!, jaccard, shared, intersection: shared.length, union: union.size });
  }
  pairs.sort((a, b) => b.jaccard - a.jaccard || byteOrder(a.a, b.a) || byteOrder(a.b, b.b));
  const delegations = []; let skillFiles = 0, blocksDiscovered = 0;
  for (const [skill, folder] of trees.skills) {
    if (!await reader.read(`${folder}/SKILL.md`)) continue;
    for (const file of await reader.markdown(folder)) {
      skillFiles++; const lines = linesOf(file.text), fenced = fencedLines(lines);
      const starts = lines.map((line, i) => !fenced[i] && /^#{1,6}\s/.test(line) ? i : -1).filter(index => index >= 0);
      if (starts[0] !== 0) starts.unshift(0);
      for (const [number, start] of starts.entries()) {
        const end = starts[number + 1] ?? lines.length, chunk = lines.slice(start, end).join('\n');
        const prose = lines.slice(start, end).filter((_, index) => !fenced[start + index]).join('\n');
        if (!cue.test(prose)) continue;
        const roles = [...trees.roles.keys()].filter(name => new RegExp(name.includes('-') ? `(?<![\\w-])${escape(name)}(?![\\w-])` : `(?:\`${escape(name)}\`|\\*\\*${escape(name)}\\*\\*|subagent_type:\\s*${escape(name)}\\b)`).test(prose));
        if (!roles.length) continue;
        blocksDiscovered++;
        if ((selected.skill && selected.skill !== skill) || (selected.role && !roles.includes(selected.role))) continue;
        delegations.push({ skill, path: file.path, line: start + 1, heading: /^#{1,6}\s/.test(lines[start] ?? '') ? lines[start]!.replace(/^#+/, '').trim().slice(0, 70) : '(top of file)',
          roles, lines: end - start, markers: Object.fromEntries(Object.entries(markerPatterns).map(([key, pattern]) => [key, [...chunk.matchAll(pattern)].length])) });
      }
    }
  }
  return { project: root, scope: selected, discovered: { roles: trees.roles.size, skills: trees.skills.size, skillFiles, delegationBlocks: blocksDiscovered },
    roles: selected.skill ? [] : records.filter(record => !selected.role || record.name === selected.role), delegations,
    overlap: { threshold: 0.12, commonShare: 0.25, commonLimit, commonWords, population, pairs: selected.skill ? [] : pairs,
      assessed: !selected.skill, reason: selected.skill ? 'Skill-only selection does not request overlap output; population was read for role identification.' : null },
    method: 'Exact source stopword/distinctive-word Jaccard; markers are counts, not semantic brief or routing grades.', ...reader.report() };
}
