import test from 'node:test';
import assert from 'node:assert/strict';
import {transition} from '../../src/j4/ai.js';

test('PATROL enters CHASE for a visible target at the detection radius', () => {
  const observation = {visible: true, distance: 5};
  const result = transition('PATROL', observation, {detectionRadius: 5, loseRadius: 10});
  assert.equal(result, 'CHASE');
});

test('CHASE returns to PATROL when the target is invisible', () => {
  const observation = {visible: false, distance: 2};
  const result = transition('CHASE', observation, {detectionRadius: 5, loseRadius: 10});
  assert.equal(result, 'PATROL');
});

test('CHASE returns to PATROL beyond the lose radius', () => {
  const observation = {visible: true, distance: 10.01};
  const result = transition('CHASE', observation, {detectionRadius: 5, loseRadius: 10});
  assert.equal(result, 'PATROL');
});

test('CHASE is retained between detection and lose radii', () => {
  const observation = {visible: true, distance: 7};
  const result = transition('CHASE', observation, {detectionRadius: 5, loseRadius: 10});
  assert.equal(result, 'CHASE');
});

test('CHASE is retained exactly at the lose radius', () => {
  const observation = {visible: true, distance: 10};
  const result = transition('CHASE', observation, {detectionRadius: 5, loseRadius: 10});
  assert.equal(result, 'CHASE');
});

test('PATROL is retained for a visible target beyond detection', () => {
  const observation = {visible: true, distance: 5.01};
  const result = transition('PATROL', observation, {detectionRadius: 5, loseRadius: 10});
  assert.equal(result, 'PATROL');
});

test('supplied configuration controls detection and loss thresholds', () => {
  const observation = {visible: true, distance: 7};
  const config = {detectionRadius: 8, loseRadius: 9};
  assert.equal(transition('PATROL', observation, config), 'CHASE');
  assert.equal(transition('CHASE', {visible: true, distance: 9.01}, config), 'PATROL');
});

test('identical frozen inputs produce the same result without mutation', () => {
  const observation = Object.freeze({visible: true, distance: 3});
  const config = Object.freeze({detectionRadius: 5, loseRadius: 10});
  const first = transition('PATROL', observation, config);
  const second = transition('PATROL', observation, config);
  assert.equal(first, 'CHASE');
  assert.equal(second, first);
  assert.deepEqual(observation, {visible: true, distance: 3});
  assert.deepEqual(config, {detectionRadius: 5, loseRadius: 10});
});
