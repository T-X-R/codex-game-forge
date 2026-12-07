import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSave} from '../../src/j4/save.js';

test('valid save returns selected own numeric score and health', () => {
  const text = '{"score":2,"health":14}';
  const result = parseSave(text);
  assert.deepEqual(result, {score:2, health:14});
  assert.equal(Object.hasOwn(result, 'score'), true);
  assert.equal(Object.hasOwn(result, 'health'), true);
});

test('malformed JSON is rejected without exposing its content', () => {
  const text = '{"private-marker":';
  assert.throws(() => parseSave(text), {name:'SyntaxError', message:'Invalid save JSON'});
});

test('literal proto injection is rejected without changing object prototypes', () => {
  const baseline = Object.getOwnPropertyDescriptors(Object.prototype);
  const text = '{"score":2,"health":14,"__proto__":{"polluted":true}}';
  assert.throws(() => parseSave(text), TypeError);
  assert.deepEqual(Object.getOwnPropertyDescriptors(Object.prototype), baseline);
  assert.equal(Object.hasOwn(Object.prototype, 'polluted'), false);
});

test('negative health is rejected', () => {
  assert.throws(() => parseSave('{"score":2,"health":-1}'), TypeError);
});

test('zero health and zero score are accepted', () => {
  assert.deepEqual(parseSave('{"score":0,"health":0}'), {score:0, health:0});
});

test('unknown keys are rejected', () => {
  assert.throws(() => parseSave('{"score":2,"health":14,"admin":true}'), TypeError);
});

test('inherited field names cannot replace required own fields', () => {
  const text = '{"__proto__":{"score":2,"health":14}}';
  assert.throws(() => parseSave(text), TypeError);
});

test('missing score and missing health are rejected', () => {
  for (const text of ['{}', '{"score":2}', '{"health":14}']) {
    assert.throws(() => parseSave(text), TypeError);
  }
});

test('JSON primitives and arrays are rejected', () => {
  for (const text of ['null', 'true', '2', '"save"', '[]', '[2,14]']) {
    assert.throws(() => parseSave(text), TypeError);
  }
});

test('numeric strings booleans and null fields are rejected', () => {
  for (const value of ['2', true, null, {}, []]) {
    assert.throws(() => parseSave(JSON.stringify({score:value, health:14})), TypeError);
    assert.throws(() => parseSave(JSON.stringify({score:2, health:value})), TypeError);
  }
});

test('overflowing JSON numbers are rejected for either field', () => {
  assert.throws(() => parseSave('{"score":1e400,"health":14}'), TypeError);
  assert.throws(() => parseSave('{"score":2,"health":1e400}'), TypeError);
});

test('non-string input is rejected without coercion', () => {
  for (const value of [null, undefined, 2, {}, ['save']]) {
    assert.throws(() => parseSave(value), TypeError);
  }
});

test('each parse returns an independent selected object', () => {
  const text = '{"score":2,"health":14}';
  const first = parseSave(text);
  first.health = 0;
  const second = parseSave(text);
  assert.notEqual(second, first);
  assert.deepEqual(second, {score:2, health:14});
});
