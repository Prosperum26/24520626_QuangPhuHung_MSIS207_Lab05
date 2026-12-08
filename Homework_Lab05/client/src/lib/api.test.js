import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiFetch } from './api.js';

function stubFetch(status, body) {
  const calls = [];
  vi.stubGlobal('fetch', async (url, init) => {
    calls.push({ url, init });
    return { ok: status < 400, status, json: async () => body };
  });
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe('apiFetch (H0-06)', () => {
  it('GETs JSON from the API base URL and passes the abort signal', async () => {
    const calls = stubFetch(200, [{ _id: 'r1' }]);
    const { signal } = new AbortController();
    expect(await apiFetch('/api/v2/reels', { signal })).toEqual([{ _id: 'r1' }]);
    expect(calls[0].url).toMatch(/\/api\/v2\/reels$/);
    expect(calls[0].init.signal).toBe(signal);
    expect(calls[0].init.headers.Authorization).toBeUndefined();
  });

  it('sends a JSON body and a Bearer token', async () => {
    const calls = stubFetch(201, { ok: true });
    await apiFetch('/x', { method: 'POST', body: { a: 1 }, token: 't0k' });
    expect(calls[0].init).toMatchObject({ method: 'POST', body: '{"a":1}' });
    expect(calls[0].init.headers).toMatchObject({
      'Content-Type': 'application/json',
      Authorization: 'Bearer t0k',
    });
  });

  it('throws ApiError with status and server message when !res.ok', async () => {
    stubFetch(409, { error: 'Already endorsed' });
    const err = await apiFetch('/x').catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(409);
    expect(err.message).toBe('Already endorsed');
  });
});
