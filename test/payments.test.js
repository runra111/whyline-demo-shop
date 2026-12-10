import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chargeOrder } from '../src/payments/paycore.js';

const order = { id: 'order-1', total: 3900, card: 'tok_ok' };

const quiet = { wait: async () => {}, log: () => {} };

const answer = (status, body = {}) => Response.json(body, { status });

// Plays the given answers in turn and records the requests. The last answer repeats.
function fakePayCore(...answers) {
  const calls = [];
  const request = async (url, options) => {
    calls.push({ url, ...options });
    const next = answers[Math.min(calls.length, answers.length) - 1];
    if (next instanceof Error) throw next;
    return next.clone();
  };
  return { calls, request };
}

test('a charge sends the total in KZT', async () => {
  const { calls, request } = fakePayCore(answer(201, { id: 'ch_1' }));
  assert.deepEqual(await chargeOrder(order, { request }), { id: 'ch_1' });
  assert.deepEqual(JSON.parse(calls[0].body), {
    amount: 3900,
    currency: 'KZT',
    card: 'tok_ok',
    reference: 'order-1',
  });
});

test('a decline carries its code', async () => {
  const { request } = fakePayCore(answer(402, { decline_code: 'insufficient_funds' }));
  await assert.rejects(chargeOrder(order, { request, ...quiet }), {
    status: 402,
    declineCode: 'insufficient_funds',
  });
});

test('a failed charge is retried at most 3 times', async () => {
  const { calls, request } = fakePayCore(answer(503));
  await assert.rejects(chargeOrder(order, { request, ...quiet }), { status: 503 });
  assert.equal(calls.length, 1 + 3);
});

test('a charge that recovers is returned', async () => {
  const { calls, request } = fakePayCore(answer(503), answer(429), answer(201, { id: 'ch_1' }));
  assert.deepEqual(await chargeOrder(order, { request, ...quiet }), { id: 'ch_1' });
  assert.equal(calls.length, 3);
});

test('every retry is logged', async () => {
  const { request } = fakePayCore(answer(503), answer(201, { id: 'ch_1' }));
  const lines = [];
  await chargeOrder(order, { request, ...quiet, log: (line) => lines.push(line) });
  assert.deepEqual(lines, ['Payment retry 1 for order-1: PayCore answered 503']);
});

test('every attempt sends the order id as the idempotency key', async () => {
  const { calls, request } = fakePayCore(answer(503));
  await assert.rejects(chargeOrder(order, { request, ...quiet }));
  assert.deepEqual(
    calls.map((call) => call.headers['idempotency-key']),
    ['order-1', 'order-1', 'order-1', 'order-1'],
  );
});

test('no answer from PayCore is retried', async () => {
  const { calls, request } = fakePayCore(
    new TypeError('fetch failed'),
    answer(201, { id: 'ch_1' }),
  );
  await chargeOrder(order, { request, ...quiet });
  assert.equal(calls.length, 2);
});

test('a 4xx answer is not retried', async () => {
  const { calls, request } = fakePayCore(answer(400));
  await assert.rejects(chargeOrder(order, { request, ...quiet }), { status: 400 });
  assert.equal(calls.length, 1);
});

test('a decline is never retried, whatever its status', async () => {
  for (const status of [402, 503]) {
    const { calls, request } = fakePayCore(answer(status, { decline_code: 'issuer_declined' }));
    await assert.rejects(chargeOrder(order, { request, ...quiet }));
    assert.equal(calls.length, 1);
  }
});
