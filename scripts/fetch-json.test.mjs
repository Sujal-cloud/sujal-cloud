import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getJson } from './fetch-json.mjs';

test('retries a transient HTTP error before returning JSON', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return calls === 1
      ? new Response('', { status: 504 })
      : new Response('{"ok":true}', { status: 200 });
  };

  try {
    assert.deepEqual(await getJson('https://example.test', {}, { retryDelayMs: 0 }), { ok: true });
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('does not retry a non-transient HTTP error', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return new Response('', { status: 404 });
  };

  try {
    await assert.rejects(getJson('https://example.test', {}, { retryDelayMs: 0 }), /HTTP 404/);
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('retries a network failure', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    if (calls === 1) throw Error('network unavailable');
    return new Response('{"ok":true}', { status: 200 });
  };

  try {
    assert.deepEqual(await getJson('https://example.test', {}, { retryDelayMs: 0 }), { ok: true });
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
