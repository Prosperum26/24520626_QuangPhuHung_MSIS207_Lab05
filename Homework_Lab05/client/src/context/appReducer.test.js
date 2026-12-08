import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('appReducer (H0-02)', () => {
  it('starts in dark theme', () => {
    expect(initialState.theme).toBe('dark');
  });

  it('TOGGLE_THEME switches dark to light and back', () => {
    const light = appReducer(initialState, { type: 'TOGGLE_THEME' });
    expect(light.theme).toBe('light');
    expect(appReducer(light, { type: 'TOGGLE_THEME' }).theme).toBe('dark');
  });

  it('does not mutate the previous state', () => {
    const before = Object.freeze({ ...initialState });
    appReducer(before, { type: 'TOGGLE_THEME' });
    expect(before).toEqual(initialState);
  });

  it('throws on an unknown action', () => {
    expect(() => appReducer(initialState, { type: 'NOPE' })).toThrow('Unknown action: NOPE');
  });
});

describe('appReducer: reel filter (H1-06)', () => {
  it('starts with no filter', () => {
    expect(initialState.reelFilter).toEqual({ player: null, stage: null });
  });

  it('SET_REEL_FILTER merges one field and keeps the other', () => {
    const a = appReducer(initialState, { type: 'SET_REEL_FILTER', payload: { player: 'Himass' } });
    const b = appReducer(a, { type: 'SET_REEL_FILTER', payload: { stage: 'Grand Final' } });
    expect(b.reelFilter).toEqual({ player: 'Himass', stage: 'Grand Final' });
    expect(appReducer(b, { type: 'SET_REEL_FILTER', payload: { player: null } }).reelFilter).toEqual({
      player: null,
      stage: 'Grand Final',
    });
  });

  it('does not mutate the previous filter', () => {
    const before = Object.freeze({ ...initialState, reelFilter: Object.freeze({ player: null, stage: null }) });
    appReducer(before, { type: 'SET_REEL_FILTER', payload: { player: 'TanVuu' } });
    expect(before.reelFilter.player).toBeNull();
  });
});

// HW3: phòng chat và tin nhắn dùng chung reducer.
describe('appReducer: chat (H3-03)', () => {
  const msg = (id, roomId = 'community-appeal') => ({ _id: id, roomId, text: id });

  it('starts in community-appeal with no messages', () => {
    expect(initialState).toMatchObject({ activeRoom: 'community-appeal', messages: [] });
  });

  it('SET_ROOM switches room and clears the old messages', () => {
    const next = appReducer({ ...initialState, messages: [msg('a')] }, { type: 'SET_ROOM', payload: 'hen-ho' });
    expect(next).toMatchObject({ activeRoom: 'hen-ho', messages: [] });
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
    const next = appReducer({ ...initialState, messages: [msg('a')] }, { type: 'APPEND_MESSAGE', payload: msg('b') });
    expect(next.messages.map((m) => m._id)).toEqual(['a', 'b']);
  });

  it('APPEND_MESSAGE ignores a duplicate _id (POST response and Pusher event)', () => {
    const state = { ...initialState, messages: [msg('a')] };
    expect(appReducer(state, { type: 'APPEND_MESSAGE', payload: msg('a') })).toBe(state);
  });

  it('APPEND_MESSAGE ignores a late message from another room', () => {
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
