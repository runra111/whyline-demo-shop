import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceCart } from '../src/cart.js';

test('the server takes prices from the catalog, not from the browser', () => {
  const cart = priceCart([
    { id: 'sencha-uji', quantity: 2, price: 1 },
    { id: 'huila', quantity: 1 },
  ]);
  assert.equal(cart.subtotal, 2 * 3900 + 4800);
});

test('a broken cart is rejected', () => {
  assert.throws(() => priceCart([]), /empty/);
  assert.throws(() => priceCart([{ id: 'cocoa', quantity: 1 }]), /Unknown product/);
  assert.throws(() => priceCart([{ id: 'huila', quantity: 0 }]), /quantity/);
  assert.throws(() => priceCart([{ id: 'huila', quantity: 1.5 }]), /quantity/);
});
