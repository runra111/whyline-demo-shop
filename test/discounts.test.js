import assert from 'node:assert/strict';
import { test } from 'node:test';
import { discountFor } from '../src/discounts.js';

test('a code takes its percent off', () => {
  assert.equal(discountFor('FIRSTCUP', 7800), 780);
  assert.equal(discountFor(' teatime ', 3999), 599);
});

test('no code means no discount', () => {
  assert.equal(discountFor('', 7800), 0);
  assert.equal(discountFor(undefined, 7800), 0);
});

test('an unknown code is an error', () => {
  assert.throws(() => discountFor('FREE', 7800), /does not exist/);
});
