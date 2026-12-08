import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAuthUser } from './useAuthUser.js';

const fake = vi.hoisted(() => ({ listener: null, unsubscribe: null }));
vi.mock('./firebase.js', () => ({ auth: { name: 'fake-auth' } }));
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (auth, fn) => {
    fake.listener = fn;
    fake.unsubscribe = vi.fn();
    return fake.unsubscribe;
  },
}));

describe('useAuthUser (H0-06)', () => {
  it('is undefined while Firebase is still checking, then follows the auth state', () => {
    const { result } = renderHook(() => useAuthUser());
    expect(result.current).toBeUndefined();
    act(() => fake.listener({ uid: 'u1', displayName: 'Hung' }));
    expect(result.current).toMatchObject({ uid: 'u1' });
    act(() => fake.listener(null));
    expect(result.current).toBeNull();
  });

  it('unsubscribes the auth listener on unmount', () => {
    const { unmount } = renderHook(() => useAuthUser());
    unmount();
    expect(fake.unsubscribe).toHaveBeenCalledTimes(1);
  });
});
