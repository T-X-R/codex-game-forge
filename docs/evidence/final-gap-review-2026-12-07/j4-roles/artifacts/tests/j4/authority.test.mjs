import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMove} from '../../src/j4/authority.js';

test('matching authenticated player advances position and sequence in a new state', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4, health: 20});
  const command = Object.freeze({playerId: 'alice', position: 12, sequence: 5, health: 0});
  const next = applyMove(state, command, 'alice');
  assert.notEqual(next, state);
  assert.deepEqual(next, {playerId: 'alice', position: 12, sequence: 5, health: 20});
  assert.deepEqual(state, {playerId: 'alice', position: 0, sequence: 4, health: 20});
  assert.equal(command.health, 0);
});

test('spoofed command player returns the original state', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4});
  const next = applyMove(state, {playerId: 'bob', position: 12, sequence: 5}, 'alice');
  assert.equal(next, state);
  assert.deepEqual(state, {playerId: 'alice', position: 0, sequence: 4});
});

test('authenticated player cannot update another players state', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4});
  const next = applyMove(state, {playerId: 'bob', position: 12, sequence: 5}, 'bob');
  assert.equal(next, state);
});

test('missing authentication rejects an otherwise valid command', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4});
  const command = {playerId: 'alice', position: 12, sequence: 5};
  for (const identity of [undefined, null, '', false]) {
    assert.equal(applyMove(state, command, identity), state);
  }
});

test('replayed and stale commands retain the original state', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4});
  for (const sequence of [4, 3]) {
    assert.equal(applyMove(state, {playerId: 'alice', position: 12, sequence}, 'alice'), state);
  }
});

test('skipped and fractional sequences retain the original state', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4});
  for (const sequence of [6, 4.5, NaN, Infinity, '5']) {
    assert.equal(applyMove(state, {playerId: 'alice', position: 12, sequence}, 'alice'), state);
  }
});

test('nonfinite and nonnumeric positions retain the original state', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4});
  for (const position of [NaN, Infinity, -Infinity, '12', null, {}, undefined]) {
    assert.equal(applyMove(state, {playerId: 'alice', position, sequence: 5}, 'alice'), state);
  }
});

test('missing or primitive commands retain the original state', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: 4});
  for (const command of [undefined, null, false, 5, 'move', {}]) {
    assert.equal(applyMove(state, command, 'alice'), state);
  }
});

test('accepted command cannot be replayed after advancing the sequence', () => {
  const state = {playerId: 'alice', position: 0, sequence: 4};
  const command = {playerId: 'alice', position: -3, sequence: 5};
  const next = applyMove(state, command, 'alice');
  assert.equal(next.sequence, 5);
  assert.equal(applyMove(next, command, 'alice'), next);
});

test('unsafe sequence increments reject instead of losing ordering precision', () => {
  const state = Object.freeze({playerId: 'alice', position: 0, sequence: Number.MAX_SAFE_INTEGER});
  const command = {playerId: 'alice', position: 1, sequence: Number.MAX_SAFE_INTEGER + 1};
  assert.equal(applyMove(state, command, 'alice'), state);
});
