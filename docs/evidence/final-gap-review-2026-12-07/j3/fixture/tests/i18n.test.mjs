import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const json = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8'));
async function fixture() {
  const sandbox = { window: {}, Intl, URL };
  vm.runInNewContext(await readFile(new URL('../src/room-i18n.js', import.meta.url), 'utf8'), sandbox);
  const diagnostics = [];
  const config = await json('assets/data/strings/locales.json');
  const tables = { en: await json(config.tables.en), 'zh-CN': await json(config.tables['zh-CN']) };
  const context = await json(config.contextFile);
  return { diagnostics, i18n: sandbox.window.RoomI18n.create({ config, tables, context,
    locale: 'zh-CN', diagnostic: item => diagnostics.push(item) }) };
}

test('rejects actual immutable Chinese placeholder mismatch and missing translations to English fallback', async () => {
  const { i18n, diagnostics } = await fixture();
  assert.equal(i18n.text('ui.hud.score_label', { score: 1234567 }), 'Score 1,234,567');
  assert.equal(i18n.text('ui.hud.health_label', { health: 3 }), 'Health 3');
  assert.equal(diagnostics.filter(x => x.code === 'I18N_INVALID_TRANSLATION').length, 2);
  i18n.setLocale('unsupported');
  assert.equal(i18n.locale, 'en');
  assert.equal(i18n.text('ui.actions.pause'), 'Pause');
});

test('missing source and invalid integer parameters never leak raw keys or braces', async () => {
  const { i18n, diagnostics } = await fixture();
  assert.equal(i18n.text('unknown.source'), '[Missing text]');
  for (const score of [-1, 1.5, NaN, '2', undefined]) {
    assert.equal(i18n.text('ui.hud.score_label', { score }), '[Missing text]');
  }
  assert(diagnostics.some(x => x.code === 'I18N_MISSING_SOURCE'));
  assert.equal(diagnostics.filter(x => x.code === 'I18N_INVALID_PARAMETERS').length, 5);
});

test('approved helpers and all original records match catalog; boundary scores are not truncated', async () => {
  const { i18n, diagnostics } = await fixture();
  i18n.setLocale('en');
  assert.equal(i18n.text('ui.hud.action_hint'), 'Space / A');
  assert.equal(i18n.text('ui.hud.loading'), 'Loading…');
  assert.equal(i18n.text('ui.hud.unavailable'), 'Unavailable');
  const source = await json('assets/data/strings/strings-en.json');
  const context = await json('assets/data/strings/string-context.json');
  assert.equal(Object.keys(source).length, 18);
  for (const [key, value] of Object.entries(source)) {
    assert.deepEqual({ text: context.entries[key].text, context: context.entries[key].context }, value);
  }
  const boundary = Number.MAX_VALUE;
  const rendered = i18n.text('ui.hud.score_label', { score: boundary });
  assert.equal(rendered, 'Score ' + new Intl.NumberFormat('en', { maximumFractionDigits: 0 }).format(boundary));
  assert(diagnostics.some(x => x.code === 'I18N_LENGTH_EXCEEDED'));
});

test('bootstrap exposes keyed pending slots after source load, then completes without accepting missing translations', async () => {
  const config = await json('assets/data/strings/locales.json');
  const context = await json(config.contextFile), source = await json(config.tables.en);
  let release, pendingAdapter;
  const delayed = new Promise(resolve => { release = resolve; });
  const diagnostics = [];
  const sandbox = { window: {}, Intl, URL, fetch: async url => {
    if (url.pathname.endsWith('strings-zh-CN.json')) { await delayed; return { ok: false }; }
    return { ok: true, json: async () => url.pathname.endsWith('locales.json') ? config : url.pathname.endsWith('string-context.json') ? context : source };
  } };
  vm.runInNewContext(await readFile(new URL('../src/room-i18n.js', import.meta.url), 'utf8'), sandbox);
  const loading = sandbox.window.RoomI18n.load(new URL('http://localhost/'), 'zh-CN', item => diagnostics.push(item), adapter => { pendingAdapter = adapter; });
  while (!pendingAdapter) await new Promise(resolve => setImmediate(resolve));
  assert.equal(pendingAdapter.pending, true);
  assert.equal(pendingAdapter.text('ui.hud.loading'), 'Loading…');
  release(); const loaded = await loading;
  assert.equal(loaded.pending, false);
  assert.equal(loaded.text('ui.hud.score_label', { score: 2 }), 'Score 2');
  assert(diagnostics.some(item => item.code === 'I18N_LOAD_FAILED'));
  assert(diagnostics.some(item => item.code === 'I18N_INVALID_TRANSLATION'));
});
