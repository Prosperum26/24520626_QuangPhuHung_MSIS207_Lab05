import { describe, expect, it, vi } from 'vitest';

const calls = [];
vi.mock('../../lib/api.js', () => ({
  apiFetch: async (path, options) => {
    calls.push({ path, options });
    return [];
  },
}));
const { fetchMessages, postMessage } = await import('./chatApi.js');
const { ROOMS } = await import('./rooms.js');

describe('chatApi (H3-03)', () => {
  it('fetchMessages GETs the room history with the abort signal', async () => {
    const { signal } = new AbortController();
    await fetchMessages('hen-ho', signal);
    expect(calls.at(-1)).toEqual({ path: '/api/v2/rooms/hen-ho/messages', options: { signal } });
  });

  it('postMessage POSTs only the text, with the ID token', async () => {
    await postMessage('community-appeal', 'Xin chào', 'tok');
    expect(calls.at(-1)).toEqual({
      path: '/api/v2/rooms/community-appeal/messages',
      options: { method: 'POST', body: { text: 'Xin chào' }, token: 'tok' },
    });
  });

  it('ROOMS matches the server room ids', () => {
    expect(ROOMS.map((r) => r.id)).toEqual(['community-appeal', 'hen-ho']);
  });
});
