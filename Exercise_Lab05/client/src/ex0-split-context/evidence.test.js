import { describe, expect, it } from 'vitest';
import evidence from './evidence.json';
import { initialState } from './appReducer.js';

describe('evidence.json', () => {
  it('has 20 clips with unique _id', () => {
    expect(evidence).toHaveLength(20);
    expect(new Set(evidence.map((c) => c._id)).size).toBe(20);
  });

  it('every clip matches the Clip contract', () => {
    for (const clip of evidence) {
      expect(typeof clip._id).toBe('string');
      expect(typeof clip.title).toBe('string');
      expect(['Himass', 'TanVuu']).toContain(clip.tag);
      expect(typeof clip.fps).toBe('number');
      expect(typeof clip.verticalRecoilDeg).toBe('number');
    }
  });

  it('has clips for both players', () => {
    expect(evidence.some((c) => c.tag === 'Himass')).toBe(true);
    expect(evidence.some((c) => c.tag === 'TanVuu')).toBe(true);
  });

  it('is the initial evidenceList of the app state', () => {
    expect(initialState.evidenceList).toBe(evidence);
  });
});
