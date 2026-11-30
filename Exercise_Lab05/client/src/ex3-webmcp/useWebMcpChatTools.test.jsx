import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setConsentHandler } from './consentBridge.js';
import { createModelContext } from './modelContextShim.js';
import { useWebMcpChatTools } from './useWebMcpChatTools.js';

const user = { uid: 'u1', getIdToken: async () => 'id-token-123' };
const json = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

// Consent giả bằng hàm thường (không vi.fn) vì Vitest 5 đánh fail promise reject từ vi.fn.
let consentCalls;
const approve = async (req) => {
  consentCalls.push(req);
  return true;
};
const deny = async (req) => {
  consentCalls.push(req);
  throw new Error('Action canceled by user');
};

let mc;
beforeEach(() => {
  consentCalls = [];
  mc = createModelContext();
  Object.defineProperty(navigator, 'modelContext', { value: mc, configurable: true });
  vi.stubGlobal('fetch', vi.fn(() => json({})));
});
afterEach(() => {
  cleanup();
  delete navigator.modelContext;
  setConsentHandler(null);
  vi.unstubAllGlobals();
});

const render = (props = {}) =>
  renderHook((p) => useWebMcpChatTools(p), { initialProps: { user, onReelUpdated: () => {}, ...props } });

describe('useWebMcpChatTools: registration', () => {
  it('registers sendSupportMessage and mutateReelTelemetry as non read-only', () => {
    render();
    expect(mc.listTools().map((t) => [t.name, t.readOnlyHint])).toEqual([
      ['sendSupportMessage', false],
      ['mutateReelTelemetry', false],
    ]);
  });

  it('unregisters both tools on unmount', () => {
    const { unmount } = render();
    unmount();
    expect(mc.listTools()).toEqual([]);
  });
});

describe('sendSupportMessage (Ex 3.2)', () => {
  it('cancel → no network call at all', async () => {
    setConsentHandler(deny);
    render();
    await expect(mc.callTool('sendSupportMessage', { roomId: 'hen-ho', message: 'Xin chào' })).rejects.toThrow(
      'Action canceled by user',
    );
    expect(consentCalls).toHaveLength(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('approve → POST with Bearer token and role "agent"', async () => {
    setConsentHandler(approve);
    fetch.mockReturnValueOnce(json({ _id: 'm1', roomId: 'hen-ho', role: 'agent', text: 'Xin chào' }, 201));
    render();
    const result = await mc.callTool('sendSupportMessage', { roomId: 'hen-ho', message: 'Xin chào' });

    expect(consentCalls[0]).toMatchObject({ tool: 'sendSupportMessage', args: { roomId: 'hen-ho', message: 'Xin chào' } });
    expect(consentCalls[0].reason).toMatch(/Hẹn Hò Nhưng Không Yêu/);
    const [url, init] = fetch.mock.calls[0];
    expect(url).toMatch(/\/api\/v2\/rooms\/hen-ho\/messages$/);
    expect(init.headers.Authorization).toBe('Bearer id-token-123');
    expect(JSON.parse(init.body)).toEqual({ text: 'Xin chào', role: 'agent' });
    expect(result).toEqual({ _id: 'm1', roomId: 'hen-ho', role: 'agent' });
  });

  it('rejects invalid input before asking for consent', async () => {
    setConsentHandler(approve);
    render();
    await expect(mc.callTool('sendSupportMessage', { roomId: 'other', message: 'hi' })).rejects.toThrow('Unknown room');
    await expect(mc.callTool('sendSupportMessage', { roomId: 'hen-ho', message: '   ' })).rejects.toThrow(
      'message must be 1–500 characters',
    );
    await expect(
      mc.callTool('sendSupportMessage', { roomId: 'hen-ho', message: 'x'.repeat(501) }),
    ).rejects.toThrow('message must be 1–500 characters');
    expect(consentCalls).toHaveLength(0);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('requires a signed-in user before asking for consent', async () => {
    setConsentHandler(approve);
    render({ user: null });
    await expect(mc.callTool('sendSupportMessage', { roomId: 'hen-ho', message: 'hi' })).rejects.toThrow(
      'Sign in with Google first',
    );
    expect(consentCalls).toHaveLength(0);
  });

  it('uses the latest user without re-registering', async () => {
    setConsentHandler(approve);
    fetch.mockReturnValueOnce(json({ _id: 'm2', roomId: 'hen-ho', role: 'agent' }, 201));
    const { rerender } = render({ user: null });
    const register = vi.spyOn(mc, 'registerTool');
    rerender({ user, onReelUpdated: () => {} });
    expect(register).not.toHaveBeenCalled();
    await expect(mc.callTool('sendSupportMessage', { roomId: 'hen-ho', message: 'hi' })).resolves.toMatchObject({ _id: 'm2' });
  });
});

describe('mutateReelTelemetry (Challenge D)', () => {
  const reelId = '650000000000000000000001';

  it('cancel → no network call at all', async () => {
    setConsentHandler(deny);
    render();
    await expect(mc.callTool('mutateReelTelemetry', { reelId, fps: 30 })).rejects.toThrow('Action canceled by user');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('approve → PATCH only the telemetry fields and report the updated reel', async () => {
    setConsentHandler(approve);
    const updated = { _id: reelId, title: 't', tag: 'Himass', fps: 30, verticalRecoilDeg: 12 };
    fetch.mockReturnValueOnce(json(updated));
    const onReelUpdated = vi.fn();
    render({ onReelUpdated });
    const result = await mc.callTool('mutateReelTelemetry', { reelId, fps: 30, verticalRecoilDeg: 12 });

    const [url, init] = fetch.mock.calls[0];
    expect(url).toMatch(new RegExp(`/api/v2/reels/${reelId}/telemetry$`));
    expect(init.method).toBe('PATCH');
    expect(init.headers.Authorization).toBe('Bearer id-token-123');
    expect(JSON.parse(init.body)).toEqual({ fps: 30, verticalRecoilDeg: 12 });
    expect(onReelUpdated).toHaveBeenCalledWith(updated);
    expect(result).toEqual({ _id: reelId, fps: 30, verticalRecoilDeg: 12 });
  });

  it('rejects invalid input before asking for consent', async () => {
    setConsentHandler(approve);
    render();
    await expect(mc.callTool('mutateReelTelemetry', { fps: 30 })).rejects.toThrow('reelId is required');
    await expect(mc.callTool('mutateReelTelemetry', { reelId })).rejects.toThrow('Nothing to update');
    await expect(mc.callTool('mutateReelTelemetry', { reelId, fps: 999 })).rejects.toThrow('fps must be 1–240');
    await expect(mc.callTool('mutateReelTelemetry', { reelId, verticalRecoilDeg: 120 })).rejects.toThrow(
      'verticalRecoilDeg must be 0–90',
    );
    expect(consentCalls).toHaveLength(0);
    expect(fetch).not.toHaveBeenCalled();
  });
});
