import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Controlled DOM/event boundary only; real layout and source-game integration belong to Chromium.
async function harness() {
  const nodes = [], listeners = new Map(), events = [], requests = [];
  let gamepads = [];
  let update, scene = 'play', state = { score: 0, health: 3 }, muted = false;
  const document = { baseURI: 'http://localhost/src/index.html', hasFocus: () => true };
  class Node {
    constructor(tag) { this.tagName = tag; this.hidden = false; this.disabled = false; this.tabIndex = tag === 'button' ? 0 : -1; this.children = []; this.dataset = {}; this.textContent = ''; this.isConnected = true; this.scrollWidth = this.clientWidth = 100; this.scrollHeight = this.clientHeight = 30; this.classList = { add() {} }; nodes.push(this); }
    append(...children) { for (const child of children) { this.children.push(child); child.parent = this; } }
    setAttribute(name, value) { this[name] = value; }
    focus() { document.activeElement = this; }
    closest(selector) { if (selector === '[hidden]') return this.hidden ? this : this.parent?.closest(selector); return this; }
    contains(node) { return node === this || this.children.some(child => child.contains(node)); }
    addEventListener() {} removeEventListener() {} remove() { this.isConnected = false; }
  }
  document.body = new Node('body'); const canvas = new Node('canvas'); document.body.append(canvas);
  document.activeElement = canvas; document.createElement = tag => new Node(tag); document.getElementById = () => canvas;
  const sandbox = { document, URL, Intl, navigator: { getGamepads: () => gamepads },
    requestAnimationFrame(fn) { update = fn; return 1; }, cancelAnimationFrame() {},
    CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
    addEventListener(type, fn) { listeners.set(type, fn); }, removeEventListener(type) { listeners.delete(type); },
    dispatchEvent(event) { events.push(event); listeners.get(event.type)?.(event); },
  }; sandbox.window = sandbox;
  for (const file of ['room-i18n.js', 'room-ui.js', 'room-dialogue.js']) vm.runInNewContext(await readFile(new URL('../src/' + file, import.meta.url), 'utf8'), sandbox);
  const json = async name => JSON.parse(await readFile(new URL('../assets/data/strings/' + name, import.meta.url), 'utf8'));
  const status = { pending: false };
  const i18n = sandbox.RoomI18n.create({ config: await json('locales.json'), context: await json('string-context.json'), tables: { en: await json('strings-en.json') }, status });
  const game = { get scene() { return scene; }, get state() { return state; }, press(code) { requests.push(code); } };
  const audio = { getMuted: () => muted, setMuted: value => { muted = value; } };
  const model = sandbox.RoomDialogue.create({ canProgress: () => scene === 'play', onChange: detail => sandbox.dispatchEvent(new sandbox.CustomEvent('room:dialogue-state', { detail })) });
  const dialogue = { snapshot: model.snapshot, request: model.request };
  const ui = sandbox.RoomUI.mount({ i18n, game, audio, dialogue });
  const key = (code, repeat = false) => listeners.get('keydown')({ code, repeat, preventDefault() {}, stopImmediatePropagation() {} });
  const release = code => listeners.get('keyup')({ code });
  return { ui, status, sandbox, requests, events, key, release, audio, dialogue, game,
    frame: () => update(), blur: () => listeners.get('blur')(),
    node: id => nodes.find(node => node.id === 'hud-' + id),
    setState(value) { state = value; }, setScene(value) { scene = value; },
    pad(buttons) { gamepads = [{ index: 0, connected: true, mapping: 'standard', buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: buttons.includes(i) })) }]; } };
}

test('pending data/catalog and invalid audio state use keyed same-slot feedback and disabled controls', async () => {
  const h = await harness();
  h.status.pending = true; h.ui.render();
  assert.equal(h.node('pause').textContent, 'Loading…'); assert(h.node('pause').disabled); assert(h.node('mute').disabled);
  h.status.pending = false; h.setState(undefined); h.ui.render();
  assert.equal(h.node('health').children[1].textContent, 'Loading…');
  h.setState({ health: NaN, score: -1 }); h.audio.getMuted = () => undefined; h.ui.render();
  assert.equal(h.node('health').children[1].textContent, '! Unavailable');
  assert.equal(h.node('score').children[0].textContent, '! Unavailable');
  assert.equal(h.node('mute').textContent, '! Unavailable'); assert(h.node('mute').disabled);
  h.ui.dispose(); assert.equal(h.sandbox.roomUIActive, false);
});

test('held keyboard edges, same-frame pause priority and blur cannot queue a game action', async () => {
  const h = await harness();
  h.key('Space'); h.key('Space', true); h.frame();
  assert.deepEqual(h.requests, ['Space']);
  h.frame(); assert.deepEqual(h.requests, ['Space']);
  h.release('Space'); h.key('Space'); h.key('Escape'); h.frame();
  assert.deepEqual(h.requests, ['Space', 'Escape']);
  h.setScene('pause'); h.ui.render();
  assert.deepEqual(JSON.parse(JSON.stringify(h.events.at(-1).detail)), { type: 'ui_activate', action: 'pause', origin: 'keyboard' });
  h.setScene('play'); h.release('Space'); h.key('Space'); h.blur(); h.frame();
  assert.equal(h.requests.filter(code => code === 'Space').length, 1);
});

test('mute uses shared acknowledgement and emits one exact metadata event per accepted edge', async () => {
  const h = await harness(); h.key('KeyM'); h.key('KeyM', true); h.ui.render();
  assert.equal(h.node('mute').textContent, 'Unmute');
  assert.deepEqual(JSON.parse(JSON.stringify(h.events.map(event => event.detail))), [{ type: 'ui_activate', action: 'mute', origin: 'keyboard' }]);
  h.release('KeyM'); h.key('KeyM');
  assert.equal(h.node('mute').textContent, 'Mute'); assert.equal(h.events.length, 2);
});

test('same-frame Enter then Escape dismisses real choice without committing a selection', async () => {
  const h = await harness(); h.dialogue.request({ action: 'open' });
  h.key('Enter'); h.key('Escape'); h.frame();
  assert.equal(h.dialogue.snapshot().phase, 'inactive');
  const actions = h.events.filter(event => event.type === 'room:ui').map(event => event.detail.action);
  assert.deepEqual(actions, ['dialogue-dismiss']);
});

test('same-frame Enter then simulated standard Start preserves unanswered choice and no select cue', async () => {
  const h = await harness(); h.dialogue.request({ action: 'open' }); h.pad([]); h.frame();
  h.key('Enter'); h.pad([9]); h.frame(); h.setScene('pause'); h.ui.render();
  assert.equal(h.dialogue.snapshot().phase, 'choice');
  assert(!h.events.some(event => event.type === 'room:ui' && event.detail.action === 'dialogue-select'));
  assert.equal(h.node('pause').textContent, 'Resume');
});

test('unavailable Pause is labelled and invalid snapshots emit deduplicated developer diagnostics', async () => {
  const h = await harness(); h.game.press = undefined; h.setState({ score: -1, health: NaN }); h.audio.getMuted = () => undefined;
  h.ui.render(); h.ui.render();
  assert.equal(h.node('pause').textContent, '! Unavailable'); assert(h.node('pause').disabled);
  const diagnostics = h.events.filter(event => event.type === 'room:ui-diagnostic').map(event => event.detail.field);
  assert.deepEqual(diagnostics.sort(), ['audio', 'health', 'pause', 'score']);
});
