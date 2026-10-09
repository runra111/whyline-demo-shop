import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findProducts } from '../src/catalog.js';

const ids = (query) => findProducts(query).map((product) => product.id);

test('an empty search returns the whole catalog', () => {
  assert.equal(findProducts().length, 10);
});

test('search looks at the name and the origin', () => {
  assert.deepEqual(ids('sencha'), ['sencha-uji']);
  assert.deepEqual(ids('INDIA'), ['assam-breakfast', 'darjeeling-first']);
  assert.deepEqual(ids('india darjeeling'), ['darjeeling-first']);
  assert.deepEqual(ids('cocoa'), []);
});
