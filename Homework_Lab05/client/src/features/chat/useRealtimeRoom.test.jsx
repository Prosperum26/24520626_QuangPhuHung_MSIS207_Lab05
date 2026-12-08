import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider, useAppState } from '../../context/AppProvider.jsx';
import { useRealtimeRoom } from './useRealtimeRoom.js';

// Pusher giả: ghi lại mọi bước để kiểm thứ tự teardown và số socket đã mở.
const fake = vi.hoisted(() => ({ log: [], instances: [] }));
vi.mock('pusher-js', () => ({
  default: class FakePusher {
    constructor() {
      this.events = {};
      this.connection = { bind: (event, fn) => (this.onState = fn) };
      fake.instances.push(this);
      fake.log.push('new Pusher');
    }
    subscribe(name) {
      fake.log.push(`subscribe ${name}`);
      return {
        bind: (event, fn) => (this.events[event] = fn),
        unbind_all: () => fake.log.push(`unbind_all ${name}`),
      };
    }
    unsubscribe(name) {
      fake.log.push(`unsubscribe ${name}`);
    }
    disconnect() {
      fake.log.push('disconnect');
    }
  },
}));

function useHarness(roomId) {
  const status = useRealtimeRoom(roomId);
  return { status, state: useAppState() };
}
const render = (roomId) =>
  renderHook(({ roomId }) => useHarness(roomId), { wrapper: AppProvider, initialProps: { roomId } });
const msg = (i, roomId = 'community-appeal') => ({ _id: `m${i}`, roomId, text: `tin ${i}` });

beforeEach(() => {
  vi.stubEnv('VITE_PUSHER_KEY', 'test-key');
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1');
  fake.log.length = 0;
  fake.instances.length = 0;
});
afterEach(() => vi.unstubAllEnvs());

describe('useRealtimeRoom (H3-04)', () => {
  it('opens one socket and subscribes to room-<roomId>', () => {
    render('community-appeal');
    expect(fake.log).toEqual(['new Pusher', 'subscribe room-community-appeal']);
  });

  it('keeps a single socket while 20 messages arrive and dispatches each one', () => {
    const { result } = render('community-appeal');
    act(() => {
      for (let i = 0; i < 20; i++) fake.instances[0].events['new-message'](msg(i));
    });
    expect(result.current.state.messages).toHaveLength(20);
    expect(fake.instances).toHaveLength(1);
    expect(fake.log).not.toContain('disconnect');
  });

  it('switching room tears down unbind_all → unsubscribe → disconnect, then opens the new room', () => {
    const { rerender } = render('community-appeal');
    fake.log.length = 0;
    rerender({ roomId: 'hen-ho' });
    expect(fake.log).toEqual([
      'unbind_all room-community-appeal',
      'unsubscribe room-community-appeal',
      'disconnect',
      'new Pusher',
      'subscribe room-hen-ho',
    ]);
    expect(fake.instances).toHaveLength(2);
  });

  it('unmount tears down the socket', () => {
    const { unmount } = render('hen-ho');
    fake.log.length = 0;
    unmount();
    expect(fake.log).toEqual(['unbind_all room-hen-ho', 'unsubscribe room-hen-ho', 'disconnect']);
  });

  it('reports the Pusher connection state', () => {
    const { result } = render('community-appeal');
    expect(result.current.status).toBe('connecting');
    act(() => fake.instances[0].onState({ current: 'connected' }));
    expect(result.current.status).toBe('connected');
  });
});

describe('useRealtimeRoom without Pusher config (H3-04)', () => {
  it('opens no socket and reports "disabled"', () => {
    vi.stubEnv('VITE_PUSHER_KEY', '');
    const { result } = render('community-appeal');
    expect(result.current.status).toBe('disabled');
    expect(fake.instances).toHaveLength(0);
  });
});
