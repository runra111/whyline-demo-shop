import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../src/server.js';
import { listen } from './helpers.js';

test('the health check answers', async (t) => {
  const url = await listen(t, createApp());
  const response = await fetch(`${url}/health`);
  assert.deepEqual(await response.json(), { ok: true });
});
