import { afterEach, describe, expect, it, vi } from 'vitest';
import { setConsentHandler } from './consentBridge.js';
import { createModelContext, installModelContextShim } from './modelContextShim.js';

const echo = { name: 'echo', description: 'Trả lại input', inputSchema: {}, readOnlyHint: true, execute: async (args) => args };

afterEach(() => setConsentHandler(null));

describe('createModelContext (H2-01)', () => {
  it('registers, lists (without execute) and unregisters tools', () => {
    const mc = createModelContext();
    mc.registerTool(echo);
    expect(mc.listTools()).toEqual([{ name: 'echo', description: 'Trả lại input', inputSchema: {}, readOnlyHint: true }]);
    mc.unregisterTool('echo');
    expect(mc.listTools()).toEqual([]);
  });

  it('listTools returns the same array until the tool list changes', () => {
    const mc = createModelContext();
    mc.registerTool(echo);
    const first = mc.listTools();
    expect(mc.listTools()).toBe(first);
    mc.unregisterTool('echo');
    expect(mc.listTools()).not.toBe(first);
  });

  it('throws when a tool name is registered twice', () => {
    const mc = createModelContext();
    mc.registerTool(echo);
    expect(() => mc.registerTool(echo)).toThrow('Tool already registered: echo');
  });

  it('notifies subscribers on register and unregister', () => {
    const mc = createModelContext();
    const listener = vi.fn();
    const stop = mc.subscribe(listener);
    mc.registerTool(echo);
    mc.unregisterTool('echo');
    stop();
    mc.registerTool(echo);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('callTool runs execute(args, client)', async () => {
    const mc = createModelContext();
    mc.registerTool(echo);
    await expect(mc.callTool('echo', { a: 1 })).resolves.toEqual({ a: 1 });
    await expect(mc.callTool('nope')).rejects.toThrow('Unknown tool: nope');
  });

  it('client.requestUserInteraction asks the consent UI with tool name, args and reason', async () => {
    const handler = vi.fn(async () => true);
    setConsentHandler(handler);
    const mc = createModelContext();
    mc.registerTool({
      ...echo,
      name: 'write',
      readOnlyHint: false,
      execute: async (args, client) => {
        await client.requestUserInteraction({ reason: 'Đăng tin' });
        return 'done';
      },
    });
    await expect(mc.callTool('write', { x: 1 })).resolves.toBe('done');
    expect(handler).toHaveBeenCalledWith({ tool: 'write', args: { x: 1 }, reason: 'Đăng tin' });
  });

  it('denies by default when no consent UI is mounted', async () => {
    const mc = createModelContext();
    mc.registerTool({ ...echo, execute: (args, client) => client.requestUserInteraction({ reason: 'r' }) });
    await expect(mc.callTool('echo')).rejects.toThrow('No consent UI available');
  });
});

describe('installModelContextShim (H2-01)', () => {
  afterEach(() => {
    delete navigator.modelContext;
  });

  it('installs navigator.modelContext only when missing', () => {
    expect('modelContext' in navigator).toBe(false);
    const installed = installModelContextShim();
    expect(navigator.modelContext).toBe(installed);
    expect(installModelContextShim()).toBe(installed);
  });

  it('keeps a native implementation if the browser has one', () => {
    const native = { registerTool() {} };
    Object.defineProperty(navigator, 'modelContext', { value: native, configurable: true });
    expect(installModelContextShim()).toBe(native);
  });
});
