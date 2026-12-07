import { posix } from 'node:path';
import { parse as parseToml } from 'smol-toml';
import { canonicalRoot } from './files.js';
import { InstructionReader, instructionTrees, scopeOptions, skillMetadata, linesOf, fencedLines, byteOrder, type ObservationScope, type InstructionFile } from './instruction-observations.js';

type Group = 'skills' | 'agents' | 'instructions' | 'rules' | 'docs' | 'hooks' | 'settings';
type Hit = { feature: string; construct: string; path: string; line: number };
const staticFeatures: Record<string, string[]> = {
  questions: ['AskUserQuestion'], subagents: ['Agent-tool', 'Task-tool', 'subagent_type', 'agent-type-list', 'cc-path:.claude/agents', 'cc-path:.claude/agent-memory'],
  'skill-loading': ['var:CLAUDE_SKILL_DIR', 'var:CLAUDE_SESSION_ID', 'var:CLAUDE_PLUGIN_ROOT', 'var:CLAUDE_PLUGIN_DATA', 'skillOverrides', 'cc-path:.claude/skills', 'cc-path:.claude/commands'],
  'shell-lines': ['shell-line'], arguments: ['$ARGUMENTS', '$N'], frontmatter: ['tools-string'],
  instructions: ['CLAUDE.md', '@import', 'rule-file', 'rule-paths', 'cc-path:.claude/rules', 'cc-path:.claude/CLAUDE.md', 'AGENTS.md'],
  hooks: ['var:CLAUDE_PROJECT_DIR'], settings: ['cc-path:.claude/settings.json', 'cc-path:.claude/settings.local.json', 'cc-path:.claude/output-styles'], tools: ['TodoWrite', 'task-tools'],
};
const dynamicFeatures: Record<string, string[]> = { hooks: ['hook', 'hook-payload', 'hook-answer'], frontmatter: ['fm'], settings: ['permission', 'settings', 'statusline-payload', 'var'], instructions: ['shared-path'] };
const payload = 'tool_input tool_name tool_response hook_event_name session_id transcript_path agent_id agent_type agent_transcript_path stop_hook_active last_assistant_message permission_mode notification_type custom_instructions'.split(' ');
const answer = 'hookSpecificOutput permissionDecision permissionDecisionReason additionalContext systemMessage suppressOutput stopReason'.split(' ');
const personal = (path: string) => /(?:^|\/)(?:\.claude|\.git|\.aws|node_modules)(?:\/|$)/.test(path) || /(?:^|\/)(?:config\.local\.toml|settings\.local\.json|AGENTS\.local\.md|auth\.json|credentials[^/]*|\.env(?:\.[^/]*)?)$/.test(path);
const rxEscape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Inventory public instructions as text; never execute the commands or follow home imports. */
export async function observeCompatibility(rootInput: string, options: ObservationScope = {}) {
  const root = await canonicalRoot(rootInput), reader = new InstructionReader(root), scope = scopeOptions(options), trees = await instructionTrees(reader);
  const files = new Map<string, { file: InstructionFile; group: Group; depth: number }>(), hits = new Map<string, Hit>();
  const add = (feature: string, construct: string, path: string, line: number) => {
    const hit = { feature, construct: construct.replaceAll(' ', '_'), path, line }; hits.set(JSON.stringify(hit), hit);
  };
  const read = async (path: string, group: Group, required = false, depth = 0) => {
    const file = await reader.read(path, required); if (file && !files.has(path)) files.set(path, { file, group, depth });
  };
  const markdown = async (path: string, group: Group) => { for (const file of await reader.markdown(path)) files.set(file.path, { file, group, depth: 0 }); };
  if (scope.skill) {
    const folder = trees.skills.get(scope.skill) ?? `.agents/skills/${scope.skill}`;
    await read(`${folder}/SKILL.md`, 'skills', true); await markdown(folder, 'skills');
  } else if (scope.role) await read(trees.roles.get(scope.role) ?? `.codex/agents/${scope.role}.toml`, 'agents', true);
  else {
    for (const folder of trees.skills.values()) { await read(`${folder}/SKILL.md`, 'skills', true); await markdown(folder, 'skills'); }
    for (const path of trees.roles.values()) await read(path, 'agents', true);
    await read('AGENTS.md', 'instructions'); await read('.codex/AGENTS.md', 'instructions');
    for (const entry of await reader.children('')) if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') await read(`${entry.name}/AGENTS.md`, 'instructions');
    await markdown('studio/rules', 'rules'); await markdown('studio/docs', 'docs');
    for (const entry of await reader.children('toolkit/src/hooks')) if (entry.isFile() && /\.(?:ts|js|mjs|cjs)$/.test(entry.name)) await read(`toolkit/src/hooks/${entry.name}`, 'hooks');
    await read('studio/codex/hook.cjs.template', 'hooks');
    await read('.codex/config.toml', 'settings'); await read('.codex/hooks.json', 'settings');
  }
  // Imports are observations only, but follow the source's four-hop coverage using
  // a separate queue so already-grouped docs still contribute transitive imports.
  const queue = [...files.values()].filter(item => item.group === 'instructions').map(item => ({ path: item.file.path, depth: 0 }));
  const imported = new Set(queue.map(item => item.path));
  for (const { path, depth } of queue) {
    const file = files.get(path)?.file; if (!file) continue;
    const lines = linesOf(file.text), fenced = fencedLines(lines); let comment = false;
    for (const [index, line] of lines.entries()) {
      if (fenced[index] && !comment) continue;
      let prose = '', remaining = line;
      while (remaining) {
        if (comment) { const end = remaining.indexOf('-->'); if (end < 0) break; remaining = remaining.slice(end + 3); comment = false; }
        else { const start = remaining.indexOf('<!--'); if (start < 0) { prose += remaining; break; } prose += remaining.slice(0, start); remaining = remaining.slice(start + 4); comment = true; }
      }
      prose = prose.replace(/(`+)([\s\S]*?)\1/g, '');
      for (const match of prose.matchAll(/(?:^|(?<=\s))@([~\w.-]*\/[\w./-]+|[\w-]+\.[A-Za-z]{1,5})\b/g)) {
        add('instructions', '@import', path, index + 1);
        const token = match[1]!, target = posix.normalize(posix.join(posix.dirname(path), token));
        if (token.startsWith('~') || posix.isAbsolute(token) || target === '..' || target.startsWith('../') || personal(target)) { reader.note(target, 'Import outside public project scope was not read'); continue; }
        if (imported.has(target)) continue;
        if (depth >= 4) { reader.note(target, 'Import exceeds four-hop observation limit'); continue; }
        imported.add(target); await read(target, 'instructions', true, depth + 1);
        queue.push({ path: target, depth: depth + 1 });
      }
    }
  }
  const lineOf = (text: string, key: string) => Math.max(1, linesOf(text).findIndex(line => line.trim() === `[${key}]` || new RegExp(`(?:^\\s*${rxEscape(key)}\\s*[:=]|["']${rxEscape(key)}["']\\s*:)`).test(line)) + 1);
  for (const { file, group } of files.values()) {
    const { path, text } = file, lines = linesOf(text);
    if (group === 'settings') {
      try {
        const settings: Record<string, unknown> = path.endsWith('.toml') ? parseToml(text) : JSON.parse(text);
        if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new Error('Expected settings object');
        for (const key of Object.keys(settings)) if (!['$schema', 'hooks', 'permissions'].includes(key)) add(key === 'skillOverrides' ? 'skill-loading' : 'settings', `settings:${key}`, path, lineOf(text, key));
        const hooks = settings.hooks;
        if (hooks !== undefined && (!hooks || typeof hooks !== 'object' || Array.isArray(hooks))) reader.note(path, 'hooks is not an event mapping');
        else if (hooks) for (const [event, groups] of Object.entries(hooks)) {
          if (!Array.isArray(groups)) { reader.note(path, `Hook ${event} groups are not an array`); continue; }
          for (const item of groups) {
            const matcher = item && typeof item === 'object' && typeof item.matcher === 'string' ? item.matcher : '';
            add('hooks', `hook:${event}${matcher ? `[${matcher}]` : ''}`, path, lineOf(text, event));
          }
        }
        const permissions = settings.permissions;
        if (permissions && typeof permissions === 'object') for (const [mode, values] of Object.entries(permissions)) {
          if (!Array.isArray(values)) { add('settings', `permission:${mode}`, path, lineOf(text, mode)); continue; }
          let cursor = Math.max(0, lineOf(text, 'permissions') - 1);
          for (const value of values) {
            const line = lines.findIndex((item, index) => index >= cursor && item.includes(JSON.stringify(value)));
            const at = line >= 0 ? line + 1 : lineOf(text, 'permissions'); cursor = Math.max(at, cursor);
            add('settings', `permission:${mode}`, path, at);
          }
        }
      } catch (error) { reader.note(path, `Settings parse failed: ${error instanceof Error ? error.message : String(error)}`); }
    }
    let fields: Record<string, unknown> = {};
    if (group === 'skills' && /^\.agents\/skills\/[^/]+\/SKILL\.md$/.test(path)) {
      const metadata = skillMetadata(text, posix.basename(posix.dirname(path))); fields = metadata.fields;
      if (metadata.state !== 'parsed') reader.note(path, `Skill metadata ${metadata.state}`);
      for (const key of Object.keys(fields)) if (!['name', 'description', 'metadata'].includes(key)) add('frontmatter', `fm:${key}`, path, Math.max(1, lines.findIndex(line => line.startsWith(`${key}:`)) + 1));
    }
    if (group === 'agents') {
      try { fields = parseToml(text); }
      catch (error) { reader.note(path, `Role metadata parse failed: ${error instanceof Error ? error.message : String(error)}`); }
      for (const key of Object.keys(fields)) if (!['name', 'description', 'developer_instructions'].includes(key)) add('frontmatter', `fm:${key}`, path, lineOf(text, key));
    }
    for (const key of group === 'agents' ? ['tools'] : group === 'skills' ? ['allowed-tools'] : []) {
      const value = fields[key];
      if (group === 'agents' && typeof value === 'string' && value.trim() && !value.trim().startsWith('[')) add('frontmatter', 'tools-string', path, lineOf(text, key));
      const entries = Array.isArray(value) ? value.map(String) : typeof value === 'string' ? value.split(/,(?![^()]*\))/).map(item => item.trim().replace(/^\[|\]$/g, '')) : [];
      for (const entry of entries) {
        if (group === 'agents' && /^Agent\s*\(/.test(entry)) add('subagents', 'agent-type-list', path, lineOf(text, key));
        if (/^Agent(?:$|\s*\()/.test(entry)) add('subagents', 'Agent-tool', path, lineOf(text, key));
        if (/^Task(?:$|\s*\()/.test(entry)) add('subagents', 'Task-tool', path, lineOf(text, key));
      }
    }
    if (group === 'instructions' && posix.basename(path) === 'AGENTS.md') add('instructions', 'AGENTS.md', path, 1);
    if (group === 'rules') {
      add('instructions', 'rule-file', path, 1);
      const index = lines.findIndex(line => /^paths\s*:/.test(line)); if (index >= 0) add('instructions', 'rule-paths', path, index + 1);
    }
    for (const [index, line] of lines.entries()) {
      const n = index + 1;
      for (const match of line.matchAll(/\$\{?(CLAUDE_[A-Z][A-Z0-9_]*)\}?/g)) {
        const variable = match[1]!;
        add(variable === 'CLAUDE_PROJECT_DIR' ? 'hooks' : ['CLAUDE_SKILL_DIR', 'CLAUDE_SESSION_ID', 'CLAUDE_PLUGIN_ROOT', 'CLAUDE_PLUGIN_DATA'].includes(variable) ? 'skill-loading' : 'settings', `var:${variable}`, path, n);
      }
      if (group === 'hooks') {
        for (const word of payload) if (new RegExp(`\\b${word}\\b`).test(line)) add('hooks', `hook-payload:${word}`, path, n);
        for (const word of answer) if (new RegExp(`\\b${word}\\b`).test(line)) add('hooks', `hook-answer:${word}`, path, n);
        if (/\bexit\s+2\b/.test(line)) add('hooks', 'hook-answer:exit-2', path, n);
        if (/"decision"/.test(line)) add('hooks', 'hook-answer:decision', path, n);
        for (const match of line.matchAll(/\.(model|workspace|context_window|cost|output_style)\.([a-z_]+)/g)) add('settings', `statusline-payload:${match[1]}.${match[2]}`, path, n);
        continue;
      }
      const patterns: [string, string, RegExp][] = [
        ['questions', 'AskUserQuestion', /\bAskUserQuestion\b/], ['subagents', 'Agent-tool', /`Agent`|\bAgent tool\b/],
        ['subagents', 'subagent_type', /\bsubagent_type\b/], ['tools', 'TodoWrite', /\bTodoWrite\b/],
        ['tools', 'task-tools', /\bTask(?:Create|Get|List|Update|Output|Stop)\b/], ['skill-loading', 'skillOverrides', /\bskillOverrides\b/],
        ['shell-lines', 'shell-line', /(?:^|\s)!`[^`]+`|^\s*```!/], ['instructions', 'CLAUDE.md', /\bCLAUDE\.md\b/], ['instructions', 'AGENTS.md', /\bAGENTS\.md\b/],
      ];
      for (const [feature, construct, pattern] of patterns) if (pattern.test(line)) add(feature, construct, path, n);
      if (/\bTask tool\b|\bTask\(\s*(?:subagent_type|description|prompt)\b/.test(line) || (/`Task`/.test(line) && /\bsub-?agents?\b|\bagents?\b|\balias\b|\bsubagent_type\b/i.test(line))) add('subagents', 'Task-tool', path, n);
      if (group === 'skills') {
        if (/\$ARGUMENTS\b/.test(line)) add('arguments', '$ARGUMENTS', path, n);
        if (/(?<![\w$\\])\$\d\b/.test(line)) add('arguments', '$N', path, n);
      }
      for (const match of line.matchAll(/\.claude\/([A-Za-z0-9_.-]+)/g)) {
        const part = match[1]!.replace(/\.+$/, ''), construct = `cc-path:.claude/${part}`;
        const feature = Object.entries(staticFeatures).find(([, list]) => list.includes(construct))?.[0];
        if (feature) add(feature, construct, path, n);
        else add(part === 'hooks' ? 'hooks' : part === 'scripts' ? 'shell-lines' : part === 'statusline.sh' ? 'settings' : 'instructions', `shared-path:.claude/${part}`, path, n);
      }
    }
  }
  const found = [...hits.values()].sort((a, b) => byteOrder(a.feature, b.feature) || byteOrder(a.construct, b.construct) || byteOrder(a.path, b.path) || a.line - b.line);
  const keys = new Map<string, { feature: string; construct: string }>();
  for (const [feature, constructs] of Object.entries(staticFeatures)) for (const construct of constructs) keys.set(`${feature}\0${construct}`, { feature, construct });
  for (const hit of found) keys.set(`${hit.feature}\0${hit.construct}`, hit);
  for (const [feature, families] of Object.entries(dynamicFeatures)) for (const family of families) if (!found.some(hit => hit.construct.startsWith(`${family}:`) && !Object.values(staticFeatures).flat().includes(hit.construct))) keys.set(`${feature}\0${family}:*`, { feature, construct: `${family}:*` });
  const counts = [...keys.values()].map(({ feature, construct }) => { const selected = found.filter(hit => hit.feature === feature && hit.construct === construct); return { feature, construct, files: new Set(selected.map(hit => hit.path)).size, hits: selected.length }; }).sort((a, b) => byteOrder(a.feature, b.feature) || byteOrder(a.construct, b.construct));
  return { project: root, scope, groups: Object.fromEntries((['skills', 'agents', 'instructions', 'rules', 'docs', 'hooks', 'settings'] as Group[]).map(group => [group, [...files.values()].filter(item => item.group === group).length])),
    counts, found, foundLines: found.length, physicalLinesWithHits: new Set(found.map(hit => `${hit.path}\0${hit.line}`)).size, filesWithHits: new Set(found.map(hit => hit.path)).size,
    method: 'Public native project files and bounded local imports; legacy constructs are observed as text, not executed or interpreted as Codex configuration.', ...reader.report() };
}
