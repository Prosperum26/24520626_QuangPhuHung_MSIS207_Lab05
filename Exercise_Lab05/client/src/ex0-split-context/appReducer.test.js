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
