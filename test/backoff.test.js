import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backoffDelay } from '../src/payments/backoff.js';

test('the delay doubles every time', () => {
  const delays = [0, 1, 2].map((retries) => backoffDelay(retries, () => 0));
  assert.deepEqual(delays, [200, 400, 800]);
});

test('jitter adds at most 20%', () => {
  const longest = backoffDelay(2, () => 1);
  assert.equal(longest, 960);
});
