import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateSkill, validateRole } from '../dist/content-check.js';

const skill = '---\nname: game-forge-example\ndescription: Explain a game mechanic.\n---\nRead the agreed brief.\n';
const role = 'name = "game-forge-example"\ndescription = "Review a mechanic."\ndeveloper_instructions = \'\'\'Read the brief.\nReturn findings.\'\'\'\n';

test('Codex metadata accepts YAML and TOML strings, including CRLF and multiline instructions', () => {
  assert.deepEqual(validateSkill(skill, 'game-forge-example').issues, []);
  assert.deepEqual(validateSkill(skill.replaceAll('\n', '\r\n'), 'game-forge-example').issues, []);
  assert.equal(validateRole(role, 'game-forge-example').name, 'game-forge-example');
  assert.deepEqual(validateRole(role, 'game-forge-example').issues, []);
  const quoted = role.replace('name =', '"name" =').replace("'''Read the brief.\nReturn findings.'''", '"Read the brief.\\nReturn findings."');
  assert.deepEqual(validateRole(quoted, 'game-forge-example').issues, []);
});

test('malformed or missing Skill metadata and empty bodies cannot pass', () => {
  for (const text of [
    'No metadata', skill.replace('---\nRead', 'Read'),
    skill.replace('description: Explain a game mechanic.', 'description: [unterminated'),
    skill.replace('description: Explain a game mechanic.', 'description: true'),
    skill.replace('description: Explain a game mechanic.', 'description: " "'),
    skill.replace('description: Explain a game mechanic.', 'name: game-forge-duplicate'),
    skill.replace('Read the agreed brief.', ''),
    skill.replace('name: game-forge-example', 'name: game-forge-Example'),
    skill.replace('name: game-forge-example', 'name: game-forge-other'),
  ]) assert.ok(validateSkill(text, 'game-forge-example').issues.length > 0, text);
});

test('role syntax, duplicate keys, wrong types and ignored host settings are reported', () => {
  for (const text of [
    role + 'name = "duplicate"\n', role.replace('"Review a mechanic."', 'false'),
    role.replace('"game-forge-example"', '"game-forge-other"'),
    role.replace("'''Read the brief.\nReturn findings.'''", '" "'),
    role.replace("'''Read the brief.\nReturn findings.'''", "'''unclosed"),
    role + 'sandbox_mode = "read-only"\n', role + 'model = "unsupported-model"\n',
    role + 'developer_instruction = "Typo"\n',
  ]) assert.ok(validateRole(text, 'game-forge-example').issues.length > 0, text);
});
