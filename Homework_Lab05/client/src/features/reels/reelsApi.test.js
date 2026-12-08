import { describe, expect, it, vi } from 'vitest';

const calls = [];
vi.mock('../../lib/api.js', () => ({
  apiFetch: async (path, options) => {
    calls.push({ path, options });
    return { ok: true };
  },
}));
const { endorseReel, fetchReels } = await import('./reelsApi.js');

describe('reelsApi (H1-03)', () => {
  it('fetchReels GETs the list with the abort signal', async () => {
    const { signal } = new AbortController();
    await fetchReels(signal);
    expect(calls.at(-1)).toEqual({ path: '/api/v2/reels', options: { signal } });
  });

  it('endorseReel POSTs a signature with the ID token', async () => {
    await endorseReel('r1', 'tok');
    expect(calls.at(-1)).toEqual({ path: '/api/v2/reels/r1/signatures', options: { method: 'POST', token: 'tok' } });
  });
});
