import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('appReducer', () => {
  it('TOGGLE_THEME switches dark to light and back', () => {
    const light = appReducer({ ...initialState, theme: 'dark' }, { type: 'TOGGLE_THEME' });
    expect(light.theme).toBe('light');
    expect(appReducer(light, { type: 'TOGGLE_THEME' }).theme).toBe('dark');
  });

  it('SET_FILTER sets the tag and resets to page 1', () => {
    const next = appReducer({ ...initialState, currentPage: 3 }, { type: 'SET_FILTER', payload: 'Himass' });
    expect(next.filterTag).toBe('Himass');
    expect(next.currentPage).toBe(1);
  });

  it('SET_FILTER with null clears the filter', () => {
    const next = appReducer({ ...initialState, filterTag: 'TanVuu' }, { type: 'SET_FILTER', payload: null });
    expect(next.filterTag).toBeNull();
  });

  it('SET_PAGE sets the current page', () => {
    expect(appReducer(initialState, { type: 'SET_PAGE', payload: 2 }).currentPage).toBe(2);
  });

  it('does not mutate the previous state', () => {
    const before = Object.freeze({ ...initialState });
    appReducer(before, { type: 'TOGGLE_THEME' });
    appReducer(before, { type: 'SET_FILTER', payload: 'Himass' });
    appReducer(before, { type: 'SET_PAGE', payload: 2 });
    expect(before).toEqual(initialState);
  });

  it('throws on an unknown action', () => {
    expect(() => appReducer(initialState, { type: 'NOPE' })).toThrow('Unknown action: NOPE');
  });

  it('initial state matches the contract', () => {
    expect(initialState).toMatchObject({ theme: 'dark', filterTag: null, currentPage: 1, pageSize: 6 });
    expect(Array.isArray(initialState.evidenceList)).toBe(true);
  });
});

// Ex 2: phòng chat và tin nhắn dùng chung reducer với Ex 0.
describe('appReducer: chat (Ex 2)', () => {
  const msg = (id, roomId = 'community-appeal') => ({ _id: id, roomId, text: id });

  it('starts in community-appeal with no messages', () => {
    expect(initialState).toMatchObject({ activeRoom: 'community-appeal', messages: [] });
  });

  it('SET_ROOM switches room and clears the old messages', () => {
    const state = { ...initialState, messages: [msg('a')] };
    const next = appReducer(state, { type: 'SET_ROOM', payload: 'hen-ho' });
    expect(next.activeRoom).toBe('hen-ho');
    expect(next.messages).toEqual([]);
  });

  it('SET_ROOM to the same room keeps state unchanged', () => {
    const state = { ...initialState, messages: [msg('a')] };
    expect(appReducer(state, { type: 'SET_ROOM', payload: 'community-appeal' })).toBe(state);
  });

  it('SET_MESSAGES replaces the list', () => {
    const next = appReducer(initialState, { type: 'SET_MESSAGES', payload: [msg('a'), msg('b')] });
    expect(next.messages.map((m) => m._id)).toEqual(['a', 'b']);
  });

  it('APPEND_MESSAGE adds to the end', () => {
    const state = { ...initialState, messages: [msg('a')] };
    const next = appReducer(state, { type: 'APPEND_MESSAGE', payload: msg('b') });
    expect(next.messages.map((m) => m._id)).toEqual(['a', 'b']);
  });

  it('APPEND_MESSAGE ignores a duplicate _id (POST response and Pusher event)', () => {
    const state = { ...initialState, messages: [msg('a')] };
    expect(appReducer(state, { type: 'APPEND_MESSAGE', payload: msg('a') })).toBe(state);
  });

  it('APPEND_MESSAGE ignores a message from another room', () => {
    expect(appReducer(initialState, { type: 'APPEND_MESSAGE', payload: msg('x', 'hen-ho') })).toBe(initialState);
  });

  it('chat actions do not mutate the previous state', () => {
    const before = Object.freeze({ ...initialState, messages: Object.freeze([msg('a')]) });
    appReducer(before, { type: 'APPEND_MESSAGE', payload: msg('b') });
    appReducer(before, { type: 'SET_MESSAGES', payload: [] });
    appReducer(before, { type: 'SET_ROOM', payload: 'hen-ho' });
    expect(before.messages).toHaveLength(1);
  });
});
