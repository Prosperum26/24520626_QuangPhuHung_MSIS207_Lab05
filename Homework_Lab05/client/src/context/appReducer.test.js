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
