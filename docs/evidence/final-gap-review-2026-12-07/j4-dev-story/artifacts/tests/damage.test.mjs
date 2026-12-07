import test from 'node:test';
import assert from 'node:assert/strict';
import {applyDamage} from '../src/damage.js';
test('normal damage',()=>assert.equal(applyDamage(20,6),14));
test('overkill clamps',()=>assert.equal(applyDamage(3,6),0));
test('zero damage',()=>assert.equal(applyDamage(20,0),20));
