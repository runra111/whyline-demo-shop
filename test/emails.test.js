import assert from 'node:assert/strict';
import { test } from 'node:test';
import { confirmationEmail } from '../src/emails.js';

test('the email lists the order', () => {
  const email = confirmationEmail({
    id: 'order-1',
    email: 'buyer@example.com',
    lines: [{ name: 'Sencha', quantity: 2, total: 7800 }],
    total: 7020,
  });
  assert.equal(email.to, 'buyer@example.com');
  assert.match(email.text, /Sencha x 2: 7,800 KZT/);
  assert.match(email.text, /Total: 7,020 KZT/);
});
