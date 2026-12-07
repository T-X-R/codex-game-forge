import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Controlled adapters for DOM events, Canvas2D, audio and clock; no browser/device claim.
async function boot(scene = 'play') {
  const listeners = new Map(), emitted = [], drawn = [];
  const canvas = { style: {}, getContext: () => ({
    setTransform() {}, fillRect() {}, fillText(value) { drawn.push(value); },
  }) };
  const node = () => ({ gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {} }, frequency: { value: 0 },
    connect() { return this; }, start() {}, stop() {} });
  const sandbox = {
    URLSearchParams, location: { search: `?manual=1&scene=${scene}` },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    document: { getElementById: () => canvas, visibilityState: 'visible' },
    GAME_CLOCK: { now: () => 0 },
    GAME_AUDIO: { state: 'running', currentTime: 0, destination: {}, createGain: node, createOscillator: node },
    CustomEvent: class { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } },
    addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(fn); },
    removeEventListener(type, fn) { listeners.set(type, (listeners.get(type) || []).filter(f => f !== fn)); },
    dispatchEvent(event) { emitted.push(event); for (const fn of listeners.get(event.type) || []) fn(event); return true; },
    requestAnimationFrame() { throw new Error('manual fixture must not start animation'); },
    setInterval() { throw new Error('manual fixture must not start timers'); },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8');
  // Load actual game dependencies and inline source in document order. The development
  // tuning panel is excluded: it is not gameplay and requires its own DOM adapter.
  for (const script of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)) {
    if (script[1] === 'tune.js') continue;
    const source = script[1]
      ? await readFile(new URL(`../src/${script[1]}`, import.meta.url), 'utf8') : script[2];
    vm.runInContext(source, context, { filename: script[1] || 'src/index.html:inline' });
  }
  assert.ok(sandbox.roomDialogue, 'index must initialize the actual dialogue adapter');
  return { ...sandbox, context, emitted, drawn,
    send(type, detail) { sandbox.dispatchEvent(new sandbox.CustomEvent(type, { detail })); },
    key(type, code, repeat = false) { sandbox.dispatchEvent({ type, code, repeat, preventDefault() {} }); },
  };
}

const plain = value => JSON.parse(JSON.stringify(value));
const inactive = { active: false, phase: 'inactive', messageKey: null, speaker: null, choiceKeys: [] };
const prefix = 'dialogue.courier_room.';
const stateEvents = fixture => fixture.emitted.filter(e => e.type === 'room:dialogue-state');

for (const choice of ['help', 'reassure']) test(`${choice}: actual writer keys form exactly three spoken lines and reconverge`, async () => {
  const f = await boot(), api = f.roomDialogue, lines = [];
  assert.deepEqual(plain(api.snapshot()), inactive);
  assert.equal(api.request({ action: 'open' }).accepted, true);
  lines.push(api.snapshot().messageKey);
  assert.equal(api.snapshot().phase, 'choice');
  assert.equal(api.snapshot().speaker, 'Mira');
  assert.deepEqual(plain(api.snapshot().choiceKeys), [prefix + 'choice.help', prefix + 'choice.reassure']);
  assert.equal(api.request({ action: 'select', choice }).accepted, true);
  assert.equal(api.snapshot().phase, 'response');
  assert.equal(api.snapshot().speaker, 'Ren');
  assert.equal(api.snapshot().choiceKeys.length, 0);
  lines.push(api.snapshot().messageKey);
  assert.equal(api.request({ action: 'advance' }).accepted, true);
  assert.equal(api.snapshot().phase, 'close');
  assert.equal(api.snapshot().speaker, 'Mira');
  lines.push(api.snapshot().messageKey);
  assert.deepEqual(lines, [prefix + 'mira.received', prefix + 'ren.' + choice, prefix + 'mira.close']);
  const writer = await readFile(new URL('../design/narrative/dialogue/courier-room.md', import.meta.url), 'utf8');
  for (const key of lines) assert.ok(writer.includes('`' + key + '`'));
  assert.equal(api.request({ action: 'advance' }).accepted, true);
  assert.deepEqual(plain(api.snapshot()), inactive);
  assert.equal(f.game.state.score, 0);
  assert.equal(f.game.state.health, 3);
  assert.equal(stateEvents(f).length, 4);
});

test('malformed and unavailable actions reject without changes or state events', async () => {
  const f = await boot();
  for (const input of [undefined, null, [], 'open', {}, { action: 'unknown' },
    { action: 'select' }, { action: 'select', choice: 'other' },
    { action: 'open', choice: 'help' }, { action: 'open', extra: true },
    { action: 'advance' }, { action: 'dismiss' }]) {
    const ack = f.roomDialogue.request(input);
    assert.equal(ack.accepted, false);
    assert.deepEqual(plain(ack.snapshot), inactive);
  }
  assert.equal(stateEvents(f).length, 0);
});

test('duplicate/no-op open, select and dismiss reject; choice cannot be skipped', async () => {
  const f = await boot(), api = f.roomDialogue;
  api.request({ action: 'open' });
  for (const action of ['open', 'advance']) assert.equal(api.request({ action }).accepted, false);
  api.request({ action: 'select', choice: 'help' });
  assert.equal(api.request({ action: 'select', choice: 'help' }).accepted, false);
  assert.equal(api.request({ action: 'select', choice: 'reassure' }).accepted, false);
  assert.equal(api.request({ action: 'dismiss' }).accepted, true);
  assert.equal(api.request({ action: 'dismiss' }).accepted, false);
  assert.equal(api.request({ action: 'advance' }).accepted, false);
  assert.equal(stateEvents(f).length, 3);
  assert.equal(api.request({ action: 'open' }).snapshot.phase, 'choice');
});

test('pause preserves every phase and rejects progression; safe dismiss works while paused', async () => {
  const f = await boot(), api = f.roomDialogue;
  api.request({ action: 'open' });
  for (const phase of ['choice', 'response', 'close']) {
    const before = plain(api.snapshot()), count = stateEvents(f).length;
    assert.equal(before.phase, phase);
    f.game.press('KeyP'); f.game.step(1, false);
    assert.equal(f.game.scene, 'pause');
    for (const request of [{ action: 'open' }, { action: 'select', choice: 'help' }, { action: 'advance' }])
      assert.equal(api.request(request).accepted, false);
    assert.deepEqual(plain(api.snapshot()), before);
    assert.equal(stateEvents(f).length, count);
    f.game.press('Space'); f.game.step(10, false);
    f.game.press('KeyP'); f.game.step(1, false);
    assert.deepEqual(plain(api.snapshot()), before);
    if (phase === 'choice') api.request({ action: 'select', choice: 'reassure' });
    if (phase === 'response') api.request({ action: 'advance' });
  }
  f.game.press('KeyP'); f.game.step(1, false);
  assert.equal(api.request({ action: 'dismiss' }).accepted, true);
  assert.deepEqual(plain(api.snapshot()), inactive);
  assert.equal(api.request({ action: 'open' }).accepted, false);
  assert.equal(f.game.state.score, 0);
});

test('dismiss from any active phase is harmless and reopening starts fresh at the choice', async () => {
  const f = await boot(), api = f.roomDialogue;
  f.game.press('Space'); f.game.step(1, false);
  for (const phase of ['choice', 'response', 'close']) {
    api.request({ action: 'open' });
    if (phase !== 'choice') api.request({ action: 'select', choice: 'help' });
    if (phase === 'close') api.request({ action: 'advance' });
    assert.equal(api.snapshot().phase, phase);
    const count = stateEvents(f).length;
    assert.equal(api.request({ action: 'dismiss' }).accepted, true);
    assert.deepEqual(plain(api.snapshot()), inactive);
    assert.equal(stateEvents(f).length, count + 1);
    assert.equal(f.game.state.score, 2);
    assert.equal(f.game.state.health, 3);
  }
});

test('snapshots, acknowledgements and emitted snapshots are detached and deeply frozen', async () => {
  const f = await boot(), api = f.roomDialogue;
  const ack = api.request({ action: 'open' }), snapshot = api.snapshot();
  assert.equal(Object.isFrozen(api), true);
  assert.equal(Object.isFrozen(ack), true);
  for (const record of [ack.snapshot, snapshot, stateEvents(f)[0].detail]) {
    assert.equal(Object.isFrozen(record), true);
    assert.equal(Object.isFrozen(record.choiceKeys), true);
    assert.throws(() => { record.phase = 'close'; }, TypeError);
    assert.throws(() => record.choiceKeys.push('other'));
  }
  assert.notEqual(ack.snapshot, snapshot);
  assert.notEqual(snapshot.choiceKeys, api.snapshot().choiceKeys);
  api.request({ action: 'select', choice: 'help' });
  assert.equal(snapshot.phase, 'choice');
  assert.equal(ack.snapshot.phase, 'choice');
  assert.equal(api.snapshot().phase, 'response');
});

test('explicit action event reaches same handler; only committed changes emit state, never UI/audio', async () => {
  const f = await boot();
  f.send('room:dialogue-action', { action: 'open' });
  assert.equal(f.roomDialogue.snapshot().phase, 'choice');
  f.send('room:dialogue-action', { action: 'open' });
  f.send('room:dialogue-action', { action: 'select', choice: 'reassure' });
  assert.equal(f.roomDialogue.snapshot().messageKey, prefix + 'ren.reassure');
  f.send('room:dialogue-action', { action: 'advance', choice: 'help' });
  f.send('room:dialogue-action', null);
  assert.equal(stateEvents(f).length, 2);
  assert.equal(f.emitted.filter(e => ['room:ui', 'room:score'].includes(e.type)).length, 0);
});

test('opening requires active play; actual existing restart resets dialogue without extending game API', async () => {
  const f = await boot('title');
  assert.equal(f.roomDialogue.request({ action: 'open' }).accepted, false);
  f.game.press('Enter'); f.game.step(1, false);
  assert.equal(f.game.scene, 'play');
  f.roomDialogue.request({ action: 'open' });
  f.roomDialogue.request({ action: 'select', choice: 'help' });
  // Controlled setup of an existing restart scene; restart itself uses actual game input.
  vm.runInContext("scene = 'over'", f.context);
  f.game.press('KeyR'); f.game.step(1, false);
  assert.deepEqual(plain(f.roomDialogue.snapshot()), inactive);
  assert.equal(f.game.state.score, 0);
  assert.equal(f.game.state.health, 3);
  assert.deepEqual(Object.keys(f.game), ['scene', 'state', 'press', 'hold', 'events', 'step']);
  assert.equal(stateEvents(f).at(-1).detail.phase, 'inactive');
});

test('idle never opens or awards; valid Space edges retain +2 and fixed steps', async () => {
  const f = await boot();
  f.game.step(60, false);
  assert.equal(f.game.state.score, 0);
  assert.ok(Math.abs(f.game.state.t - 1) < 1e-12);
  f.key('keydown', 'Space'); f.game.step(1, false);
  f.key('keydown', 'Space', true); f.game.step(60, false);
  assert.equal(f.game.state.score, 2);
  f.key('keyup', 'Space'); f.key('keydown', 'Space'); f.game.step(1, false);
  assert.equal(f.game.state.score, 4);
  assert.deepEqual(plain(f.roomDialogue.snapshot()), inactive);
  assert.equal(f.emitted.filter(e => e.type === 'room:score').length, 2);
});

test('dialogue and paused Space cannot score or leak queued edges after dismissal/resume', async () => {
  const f = await boot(), api = f.roomDialogue;
  f.game.press('Space'); api.request({ action: 'open' }); f.game.step(1, false);
  f.key('keydown', 'Space'); f.game.step(10, false);
  f.game.press('Space'); api.request({ action: 'select', choice: 'help' });
  f.game.press('Space'); api.request({ action: 'dismiss' }); f.game.step(1, false);
  f.key('keydown', 'Space', true); f.game.step(1, false);
  assert.equal(f.game.state.score, 0);
  f.key('keyup', 'Space'); f.key('keydown', 'Space'); f.game.step(1, false);
  assert.equal(f.game.state.score, 2);
  f.game.press('KeyP'); f.game.press('Space'); f.game.step(1, false);
  f.game.press('Space'); f.game.step(3, false);
  f.game.press('KeyP'); f.game.step(1, false); f.game.step(1, false);
  assert.equal(f.game.state.score, 2);
  assert.equal(f.game.state.health, 3);
});

test('only exact active HUD marker suppresses legacy numeric score and center Paused draws', async () => {
  const f = await boot();
  for (const marker of [undefined, false, 'true', 1, true]) {
    vm.runInContext(marker === undefined ? 'delete window.roomUIActive' : `window.roomUIActive = ${JSON.stringify(marker)}`, f.context);
    f.drawn.length = 0; f.game.step(0);
    assert.deepEqual(f.drawn, marker === true ? [] : ['0']);
    f.game.press('KeyP'); f.drawn.length = 0; f.game.step(1);
    assert.deepEqual(f.drawn, marker === true ? [] : ['0', 'Paused']);
    f.game.press('KeyP'); f.game.step(1, false);
  }
});
