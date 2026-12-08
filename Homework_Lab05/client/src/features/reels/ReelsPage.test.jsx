import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../context/AppProvider.jsx';

const REELS = [
  { _id: 'a', title: 'Himass final', player: 'Himass', stage: 'Grand Final', videoUrl: '/a.mp4', recordedAt: '2026-09-23T14:00:00Z', telemetry: { fps: 60, verticalRecoilDeg: 14, syncOffsetMs: 0 }, endorsements: 2 },
  { _id: 'b', title: 'TanVuu final', player: 'TanVuu', stage: 'Grand Final', videoUrl: '/b.mp4', recordedAt: '2026-09-23T13:00:00Z', telemetry: { fps: 54, verticalRecoilDeg: 13, syncOffsetMs: 40 }, endorsements: 0 },
  { _id: 'c', title: 'Himass qualifier', player: 'Himass', stage: 'Qualifier', videoUrl: '/c.mp4', recordedAt: '2026-09-14T08:00:00Z', telemetry: { fps: 58, verticalRecoilDeg: 11, syncOffsetMs: 2 }, endorsements: 1 },
];

// Stub API và auth bằng hàm thường, điều khiển qua object `api`.
const api = vi.hoisted(() => ({ signal: null, fetchImpl: null, endorseImpl: null, user: null }));
vi.mock('./reelsApi.js', () => ({
  fetchReels: (signal) => {
    api.signal = signal;
    return api.fetchImpl();
  },
  endorseReel: (id, token) => api.endorseImpl(id, token),
}));
vi.mock('../../lib/useAuthUser.js', () => ({ useAuthUser: () => api.user }));
vi.mock('../../lib/firebase.js', () => ({ getIdToken: async () => 'tok' }));
const { ApiError } = await import('../../lib/api.js');
const { default: ReelsPage } = await import('./ReelsPage.jsx');

beforeEach(() => {
  api.fetchImpl = async () => REELS;
  api.endorseImpl = async () => ({ endorsements: 1 });
  api.user = null;
  vi.stubGlobal('IntersectionObserver', function () {
    return { observe() {}, disconnect() {} };
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const renderPage = () => render(<AppProvider><ReelsPage /></AppProvider>);
const titles = () => screen.queryAllByRole('article').map((a) => a.getAttribute('aria-label'));

describe('ReelsPage (H1-06)', () => {
  it('loads reels and keys them by _id', async () => {
    renderPage();
    expect(await screen.findByRole('article', { name: 'Himass final' })).toBeInTheDocument();
    expect(titles()).toEqual(['Himass final', 'TanVuu final', 'Himass qualifier']);
  });

  it('aborts the request on unmount', async () => {
    const { unmount } = renderPage();
    await screen.findAllByRole('article');
    unmount();
    expect(api.signal.aborted).toBe(true);
  });

  it('filters by player and stage without refetching (derived state)', async () => {
    let fetches = 0;
    api.fetchImpl = async () => {
      fetches += 1;
      return REELS;
    };
    renderPage();
    await screen.findAllByRole('article');

    const players = screen.getByRole('group', { name: 'Người chơi' });
    await userEvent.click(within(players).getByRole('button', { name: 'Himass' }));
    expect(within(players).getByRole('button', { name: 'Himass' })).toHaveAttribute('aria-pressed', 'true');
    expect(titles()).toEqual(['Himass final', 'Himass qualifier']);

    await userEvent.click(within(screen.getByRole('group', { name: 'Giai đoạn' })).getByRole('button', { name: 'Qualifier' }));
    expect(titles()).toEqual(['Himass qualifier']);
    expect(screen.getByText('1 / 3 clip')).toBeInTheDocument();
    expect(fetches).toBe(1);
  });

  it('shows an empty state when no reel matches', async () => {
    renderPage();
    await screen.findAllByRole('article');
    await userEvent.click(within(screen.getByRole('group', { name: 'Người chơi' })).getByRole('button', { name: 'TanVuu' }));
    await userEvent.click(within(screen.getByRole('group', { name: 'Giai đoạn' })).getByRole('button', { name: 'Qualifier' }));
    expect(titles()).toEqual([]);
    expect(screen.getByText(/Không có clip nào/)).toBeInTheDocument();
  });

  it('shows an error when the API is down', async () => {
    api.fetchImpl = async () => {
      throw new Error('HTTP 500');
    };
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Không tải được');
  });
});

describe('ReelsPage endorse (H1-07)', () => {
  it('asks to sign in first when signed out', async () => {
    renderPage();
    const [first] = await screen.findAllByRole('button', { name: /Ký kháng nghị/ });
    await userEvent.click(first);
    expect(screen.getByRole('status')).toHaveTextContent('Đăng nhập Google');
  });

  it('signs with the ID token and uses the server count', async () => {
    api.user = { uid: 'u1' };
    const seen = [];
    api.endorseImpl = async (id, token) => {
      seen.push([id, token]);
      return { reelId: id, endorsements: 3 };
    };
    renderPage();
    const [first] = await screen.findAllByRole('button', { name: /Ký kháng nghị/ });
    await userEvent.click(first);
    expect(seen).toEqual([['a', 'tok']]);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(first).toHaveTextContent('3');
    expect(screen.getByRole('status')).toHaveTextContent('Đã ghi nhận chữ ký');
  });

  it('409 marks the reel as already signed without changing the count', async () => {
    api.user = { uid: 'u1' };
    api.endorseImpl = async () => {
      throw new ApiError(409, 'Already endorsed');
    };
    renderPage();
    const [first] = await screen.findAllByRole('button', { name: /Ký kháng nghị/ });
    await act(() => userEvent.click(first));
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(first).toHaveTextContent('2');
    expect(screen.getByRole('status')).toHaveTextContent('Bạn đã ký clip này rồi');
  });
});
