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
