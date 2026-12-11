import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PayCoreError } from '../src/payments/paycore.js';
import { createApp } from '../src/server.js';
import { listen } from './helpers.js';

const cart = {
  orderId: '0b5c1c5e-6f0e-4c7a-9d53-3f1b1d1f7a10',
  items: [{ id: 'sencha-uji', quantity: 2 }],
  email: 'buyer@example.com',
  card: 'tok_ok',
};

async function checkout(t, body, options) {
  const url = await listen(t, createApp({ send: async () => {}, ...options }));
  const response = await fetch(`${url}/api/checkout`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

test('checkout charges the price from the catalog', async (t) => {
  const charged = [];
  const charge = async (order) => {
    charged.push(order);
    return { id: 'ch_1' };
  };
  const result = await checkout(t, cart, { charge });
  assert.equal(result.status, 201);
  assert.equal(result.body.total, 7800);
  assert.equal(charged[0].total, 7800);
});

test('checkout ignores a total sent by the browser', async (t) => {
  const charge = async () => ({ id: 'ch_1' });
  const result = await checkout(t, { ...cart, code: 'FIRSTCUP', total: 1 }, { charge });
  assert.equal(result.body.total, 7020);
});

test('checkout refuses a wrong email before charging', async (t) => {
  const charge = () => assert.fail('must not charge');
  const result = await checkout(t, { ...cart, email: 'buyer' }, { charge });
  assert.equal(result.status, 400);
});

test('checkout uses the order id from the browser', async (t) => {
  const charge = async (order) => ({ id: `ch_for_${order.id}` });
  const result = await checkout(t, cart, { charge });
  assert.equal(result.body.paymentId, `ch_for_${cart.orderId}`);
});

test('a decline tells the customer what to do', async (t) => {
  const charge = async () => {
    throw new PayCoreError('PayCore answered 402', { status: 402, declineCode: 'card_declined' });
  };
  const result = await checkout(t, cart, { charge });
  assert.equal(result.status, 402);
  assert.match(result.body.error, /Try another card/);
});

test('a mail problem does not fail a paid order', async (t) => {
  t.mock.method(console, 'error', () => {});
  const charge = async () => ({ id: 'ch_1' });
  const send = async () => {
    throw new Error('mail server is down');
  };
  const result = await checkout(t, cart, { charge, send });
  assert.equal(result.status, 201);
});

test('a failed payment sends no email and leaks no details', async (t) => {
  const charge = async () => {
    throw new PayCoreError('PayCore answered 503', { status: 503 });
  };
  const send = () => assert.fail('must not send');
  const result = await checkout(t, cart, { charge, send });
  assert.equal(result.status, 502);
  assert.doesNotMatch(result.body.error, /PayCore|503/);
});
