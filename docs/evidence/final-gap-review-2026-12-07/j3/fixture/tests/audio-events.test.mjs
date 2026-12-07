import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = name => readFile(new URL(`../src/${name}`, import.meta.url), 'utf8');

// Controlled event/audio/drawing adapters: actual source code runs, no browser or hearing test.
function eventAdapter() {
  const listeners = new Map();
  return {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    dispatchEvent(event) {
      for (const fn of listeners.get(event.type) || []) fn(event);
      return true;
    },
  };
}

class DetailEvent {
  constructor(type, options = {}) { this.type = type; this.detail = options.detail; }
}

async function gameHarness(scene = 'play') {
  const target = eventAdapter(), draws = [], gains = [], oscillators = [];
  const ac = {
    state: 'running', currentTime: 4, destination: {}, resumes: 0,
    resume() { this.resumes++; this.state = 'running'; return Promise.resolve(); },
    createGain() {
      const node = {
        gain: {
          value: 1, schedule: [],
          setValueAtTime(value, time) { this.schedule.push(['set', value, time]); },
          linearRampToValueAtTime(value, time) { this.schedule.push(['linear', value, time]); },
          exponentialRampToValueAtTime(value, time) { this.schedule.push(['exponential', value, time]); },
        },
        connect(destination) { this.destination = destination; return destination; },
      };
      gains.push(node); return node;
    },
    createOscillator() {
      const node = {
        frequency: { value: 0 },
        connect(destination) { this.destination = destination; return destination; },
        start(time) { this.started = time; },
        stop(time) { this.stopped = time; },
      };
      oscillators.push(node); return node;
    },
  };
  const ctx = { setTransform() {}, fillRect() {}, fillText(...args) { draws.push(args); } };
  const canvas = { style: {}, getContext: () => ctx };
  let contexts = 0;
  const sandbox = {
    ...target, URLSearchParams, CustomEvent: DetailEvent,
    location: { search: `?manual=1&scene=${scene}` }, innerWidth: 1280, innerHeight: 720,
    devicePixelRatio: 1, GAME_CLOCK: { now: () => 0 },
    document: { getElementById: () => canvas, visibilityState: 'visible' },
    AudioContext: function () { contexts++; return ac; },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  const html = await source('index.html');
  // Follow actual core script order and includes; unrelated optional/UI scripts are outside this harness.
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const external = match[1].match(/src="([^"]+)"/)?.[1];
    if (['config.js', 'rules.js', 'room-audio.js'].includes(external)) {
      vm.runInContext(await source(external), context, { filename: `src/${external}` });
    } else if (!external && match[2].includes('const STEP =')) {
      vm.runInContext(match[2], context, { filename: 'src/index.html:inline-game' });
    }
  }
  return {
    window: sandbox, ac, gains, oscillators, draws, contexts: () => contexts,
    emit: (type, detail) => sandbox.dispatchEvent(new DetailEvent(type, { detail })),
    gesture: () => sandbox.dispatchEvent(new DetailEvent('pointerdown')),
    key(code, repeat = false) {
      sandbox.dispatchEvent({ type: 'keydown', code, repeat, preventDefault() {} });
    },
  };
}

function assertCue(h, index, { waveform, frequency, duration, gain }) {
  const oscillator = h.oscillators[index], envelope = h.gains[index + 1];
  assert.equal(oscillator.type, waveform);
  assert.equal(oscillator.frequency.value, frequency);
  assert.equal(oscillator.started, 4);
  assert.equal(oscillator.stopped, 4 + duration);
  assert.equal(oscillator.destination, envelope);
  assert.equal(envelope.destination, h.gains[0]);
  assert.equal(h.gains[0].destination, h.ac.destination);
  assert.deepEqual(envelope.gain.schedule, [
    ['set', 0, 4], ['linear', gain, 4.005], ['exponential', 0.001, 4 + duration],
  ]);
  assert.ok(gain <= 0.12);
}

test('actual source action dispatches one award and triangle cue; idle is silent with visible score', async () => {
  const h = await gameHarness(), awards = [];
  h.window.addEventListener('room:score', event => awards.push({ ...event.detail }));
  h.gesture();
  h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.window.game.state.score, 2);
  assert.equal(h.window.game.state.health, 3);
  assert.deepEqual(awards, [{ type: 'score_awarded', score: 2, delta: 2 }]);
  assert.equal(h.oscillators.length, 1);
  assertCue(h, 0, { waveform: 'triangle', frequency: 660, duration: 0.110, gain: 0.10 });
  assert.ok(h.draws.some(([text, x, y]) => text === '2' && x === 24 && y === 32));
  h.window.game.step(60);
  assert.equal(h.window.game.state.score, 2);
  assert.equal(h.oscillators.length, 1);
  assert.equal(awards.length, 1);
  assert.ok(Math.abs(h.window.game.state.t - 61 / 60) < 1e-12);
  h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.window.game.state.score, 4);
  assert.equal(h.oscillators.length, 2);
  assert.deepEqual(awards[1], { type: 'score_awarded', score: 4, delta: 2 });
});

test('title transition, pause, draws and key repeat produce no false award', async () => {
  const h = await gameHarness('title');
  h.gesture(); h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.window.game.scene, 'play');
  assert.equal(h.window.game.state.score, 0);
  h.window.game.press('KeyP'); h.window.game.step();
  h.window.game.press('Space'); h.window.game.step(3);
  assert.equal(h.window.game.scene, 'pause');
  assert.equal(h.oscillators.length, 0);
  h.window.game.press('KeyP'); h.window.game.step();
  h.key('Space', true); h.window.game.step();
  assert.equal(h.window.game.state.score, 0);
  assert.equal(h.oscillators.length, 0);
});

test('room:ui contract selects sine cue without changing game state or making another context', async () => {
  const h = await gameHarness(); h.gesture();
  const before = JSON.stringify(h.window.game.state);
  for (const detail of [undefined, {}, { type: 'focus' }, { type: 'score_awarded' }]) h.emit('room:ui', detail);
  assert.equal(h.oscillators.length, 0);
  h.emit('room:ui', { type: 'ui_activate' });
  assert.equal(h.oscillators.length, 1);
  assertCue(h, 0, { waveform: 'sine', frequency: 440, duration: 0.080, gain: 0.06 });
  assert.equal(JSON.stringify(h.window.game.state), before);
  h.gesture(); assert.equal(h.contexts(), 1);
});

test('events and programmatic game actions before gesture are dropped and never replayed', async () => {
  const h = await gameHarness();
  h.emit('room:ui', { type: 'ui_activate' });
  h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.window.game.state.score, 2);
  assert.equal(h.contexts(), 0);
  assert.equal(h.oscillators.length, 0);
  h.gesture(); h.window.game.step();
  assert.equal(h.oscillators.length, 0);
  h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.oscillators.length, 1);
});

test('shared mute silences active output, drops both cues, persists through pause and never replays', async () => {
  const h = await gameHarness(); h.gesture();
  h.emit('room:ui', { type: 'ui_activate' });
  h.window.roomAudio.setMuted(true);
  assert.equal(h.window.roomAudio.getMuted(), true);
  assert.equal(h.gains[0].gain.value, 0);
  h.emit('room:ui', { type: 'ui_activate' });
  h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.window.game.state.score, 2);
  assert.equal(h.oscillators.length, 1);
  h.window.game.press('KeyP'); h.window.game.step();
  assert.equal(h.window.roomAudio.getMuted(), true);
  h.window.game.press('KeyP'); h.window.game.step();
  h.window.roomAudio.setMuted(false);
  assert.equal(h.gains[0].gain.value, 0.5);
  assert.equal(h.oscillators.length, 1);
  h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.oscillators.length, 2);
  h.key('KeyM'); h.window.game.step();
  assert.equal(h.window.roomAudio.getMuted(), true);
  assert.equal(h.gains[0].gain.value, 0);
  h.window.roomAudio.setMuted(false);
  h.window.CONFIG.volume.value = 0.25; h.emit('tune');
  assert.equal(h.gains[0].gain.value, 0.25);
  assert.equal(h.contexts(), 1);
});

test('mute before first gesture uses the same truth without creating a context', async () => {
  const h = await gameHarness(); h.window.roomAudio.setMuted(true);
  assert.equal(h.contexts(), 0);
  h.gesture(); assert.equal(h.gains[0].gain.value, 0);
  h.emit('room:ui', { type: 'ui_activate' });
  assert.equal(h.oscillators.length, 0);
  h.window.roomAudio.setMuted(false);
  assert.equal(h.oscillators.length, 0);
});

test('suspended context drops both event types without resume or later replay', async () => {
  const h = await gameHarness(); h.gesture(); h.ac.state = 'suspended';
  h.emit('room:ui', { type: 'ui_activate' });
  h.window.game.press('Space'); h.window.game.step();
  assert.equal(h.oscillators.length, 0);
  assert.equal(h.ac.resumes, 0);
  h.gesture();
  assert.equal(h.ac.resumes, 1);
  assert.equal(h.oscillators.length, 0);
  h.emit('room:ui', { type: 'ui_activate' });
  assert.equal(h.oscillators.length, 1);
});

test('manager rejects malformed score payloads and disposal removes both listeners', async () => {
  const sandbox = { window: {} }, target = eventAdapter(), cues = [];
  vm.runInNewContext(await source('room-audio.js'), sandbox, { filename: 'src/room-audio.js' });
  const dispose = sandbox.window.RoomAudio.listen(target, cue => cues.push(cue));
  for (const detail of [undefined, {}, { type: 'ui_activate', score: 2, delta: 2 },
    { type: 'score_awarded', score: NaN, delta: 2 }, { type: 'score_awarded', score: 2, delta: 0 },
    { type: 'score_awarded', score: 2, delta: -2 }, { type: 'score_awarded', score: 2, delta: Infinity }]) {
    target.dispatchEvent(new DetailEvent('room:score', { detail }));
  }
  assert.equal(cues.length, 0);
  target.dispatchEvent(new DetailEvent('room:score', { detail: { type: 'score_awarded', score: 2, delta: 2 } }));
  assert.equal(cues.length, 1); assert.ok(Object.isFrozen(cues[0]));
  dispose(); dispose();
  target.dispatchEvent(new DetailEvent('room:score', { detail: { type: 'score_awarded', score: 4, delta: 2 } }));
  target.dispatchEvent(new DetailEvent('room:ui', { detail: { type: 'ui_activate' } }));
  assert.equal(cues.length, 1);
});
