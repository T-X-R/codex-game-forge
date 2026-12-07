import test from 'node:test';
import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { subscribeOnce } from '../../src/j4/lifecycle.js';

test('ping delivers its event once and releases its listener', () => {
  const target = new EventTarget();
  const received = [];
  const baseline = getEventListeners(target, 'ping').length;
  const dispose = subscribeOnce(target, (event) => received.push(event));
  assert.equal(getEventListeners(target, 'ping').length, baseline + 1);

  const event = new Event('ping');
  target.dispatchEvent(event);
  target.dispatchEvent(new Event('ping'));
  dispose();
  dispose();

  assert.deepEqual(received, [event]);
  assert.equal(getEventListeners(target, 'ping').length, baseline);
});

test('repeated disposal prevents all later callback deliveries', () => {
  const target = new EventTarget();
  let calls = 0;
  const dispose = subscribeOnce(target, () => calls++);

  dispose();
  dispose();
  target.dispatchEvent(new Event('ping'));

  assert.equal(calls, 0);
  assert.equal(getEventListeners(target, 'ping').length, 0);
});

test('one hundred dispose and reenter cycles return to the listener baseline', () => {
  const target = new EventTarget();
  let calls = 0;
  const handler = () => calls++;
  const baseline = getEventListeners(target, 'ping').length;

  for (let cycle = 0; cycle < 100; cycle++) {
    const abandoned = subscribeOnce(target, handler);
    abandoned();
    abandoned();
    target.dispatchEvent(new Event('ping'));
    assert.equal(calls, cycle);
    assert.equal(getEventListeners(target, 'ping').length, baseline);

    const active = subscribeOnce(target, handler);
    target.dispatchEvent(new Event('ping'));
    target.dispatchEvent(new Event('ping'));
    active();
    active();
    assert.equal(calls, cycle + 1);
    assert.equal(getEventListeners(target, 'ping').length, baseline);
  }
});

test('disposal of an older subscription preserves a reentered subscription', () => {
  const target = new EventTarget();
  let calls = 0;
  const handler = () => calls++;
  const oldDispose = subscribeOnce(target, handler);
  oldDispose();
  const newDispose = subscribeOnce(target, handler);

  oldDispose();
  target.dispatchEvent(new Event('ping'));
  newDispose();

  assert.equal(calls, 1);
  assert.equal(getEventListeners(target, 'ping').length, 0);
});

test('recursive ping dispatch cannot invoke a subscription twice', () => {
  const target = new EventTarget();
  let calls = 0;
  const dispose = subscribeOnce(target, () => {
    calls++;
    if (calls === 1) target.dispatchEvent(new Event('ping'));
  });

  target.dispatchEvent(new Event('ping'));
  dispose();

  assert.equal(calls, 1);
  assert.equal(getEventListeners(target, 'ping').length, 0);
});
