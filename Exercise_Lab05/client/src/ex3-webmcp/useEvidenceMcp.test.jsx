import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setConsentHandler } from './consentBridge.js';
import { createModelContext } from './modelContextShim.js';
import { useEvidenceMcp } from './useEvidenceMcp.js';

const reels = [
  { _id: 'a', title: 'Himass M416', tag: 'Himass', videoUrl: '/reels/clip-1.mp4', fps: 60, verticalRecoilDeg: 14.2, endorsements: 3 },
  { _id: 'b', title: 'TanVuu Beryl', tag: 'TanVuu', videoUrl: '/reels/clip-2.mp4', fps: 59.8, verticalRecoilDeg: 16.1, endorsements: 0 },
];

let mc;
beforeEach(() => {
  mc = createModelContext();
  Object.defineProperty(navigator, 'modelContext', { value: mc, configurable: true });
});
afterEach(() => {
  cleanup(); // unmount trước khi xoá navigator.modelContext (xem Ex1Page.test.jsx)
  delete navigator.modelContext;
  setConsentHandler(null);
});

describe('useEvidenceMcp (Ex 3.1)', () => {
  it('registers searchEvidenceClips as read-only with a JSON schema', () => {
    renderHook(() => useEvidenceMcp(reels));
    const [tool] = mc.listTools();
    expect(tool).toMatchObject({
      name: 'searchEvidenceClips',
      readOnlyHint: true,
      parameters: { type: 'object', properties: { player: { type: 'string', enum: ['Himass', 'TanVuu'] } } },
    });
  });

  it('filters by player and returns telemetry fields only', async () => {
    renderHook(() => useEvidenceMcp(reels));
    const result = await mc.callTool('searchEvidenceClips', { player: 'TanVuu' });
    expect(result).toEqual([{ _id: 'b', title: 'TanVuu Beryl', tag: 'TanVuu', fps: 59.8, verticalRecoilDeg: 16.1, endorsements: 0 }]);
    expect(await mc.callTool('searchEvidenceClips', {})).toHaveLength(2);
  });

  it('rejects an unknown player', async () => {
    renderHook(() => useEvidenceMcp(reels));
    await expect(mc.callTool('searchEvidenceClips', { player: 'Hacker' })).rejects.toThrow('Unknown player');
  });

  it('never asks for consent and never touches the network', async () => {
    const consent = vi.fn();
    setConsentHandler(consent);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderHook(() => useEvidenceMcp(reels));
    await mc.callTool('searchEvidenceClips', { player: 'Himass' });
    expect(consent).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('reads the latest reels without re-registering', async () => {
    const { rerender } = renderHook(({ list }) => useEvidenceMcp(list), { initialProps: { list: [] } });
    const register = vi.spyOn(mc, 'registerTool');
    rerender({ list: reels });
    expect(register).not.toHaveBeenCalled();
    expect(await mc.callTool('searchEvidenceClips', {})).toHaveLength(2);
  });

  it('unregisters on unmount (no ghost tool)', () => {
    const { unmount } = renderHook(() => useEvidenceMcp(reels));
    unmount();
    expect(mc.listTools()).toEqual([]);
  });

  it('does nothing when the browser has no navigator.modelContext', () => {
    delete navigator.modelContext;
    expect(() => renderHook(() => useEvidenceMcp(reels)).unmount()).not.toThrow();
  });
});
