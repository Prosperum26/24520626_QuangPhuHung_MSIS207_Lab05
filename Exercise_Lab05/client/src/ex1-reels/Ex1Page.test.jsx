import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Ex1Page from './Ex1Page.jsx';

const reels = [
  { _id: 'a', title: 'Himass handcam: spray M416 Erangel', tag: 'Himass', videoUrl: '/reels/clip-1.mp4', fps: 60, verticalRecoilDeg: 14.2, endorsements: 2 },
  { _id: 'b', title: 'TanVuu handcam: Beryl full-auto Miramar', tag: 'TanVuu', videoUrl: '/reels/clip-2.mp4', fps: 59.8, verticalRecoilDeg: 16.1, endorsements: 0 },
];
const json = (body, ok = true, status = 200) => Promise.resolve({ ok, status, json: () => Promise.resolve(body) });

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', vi.fn(function () {
    return { observe() {}, disconnect() {} };
  }));
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => {
  cleanup(); // unmount trước khi gỡ stub: hook afterEach chạy kiểu stack, cleanup ở setup.js chạy sau
  vi.unstubAllGlobals();
});

describe('Ex1Page', () => {
  it('loads reels from GET /api/v2/reels', async () => {
    fetch.mockReturnValueOnce(json(reels));
    render(<Ex1Page />);
    expect(await screen.findByRole('article', { name: reels[0].title })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/v2\/reels$/);
  });

  it('endorse sends PATCH and shows the count returned by the server', async () => {
    fetch.mockReturnValueOnce(json(reels)).mockReturnValueOnce(json({ ...reels[0], endorsements: 7 }));
    render(<Ex1Page />);
    const article = await screen.findByRole('article', { name: reels[0].title });
    const endorse = article.querySelector('button:not([aria-pressed])');
    await userEvent.click(endorse);
    expect(fetch).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/v2\/reels\/a\/endorse$/), { method: 'PATCH' });
    expect(endorse).toHaveTextContent('7');
  });

  it('aborts the request on unmount', () => {
    fetch.mockReturnValueOnce(new Promise(() => {}));
    const { unmount } = render(<Ex1Page />);
    const { signal } = fetch.mock.calls[0][1];
    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
  });

  it('shows an error when the list cannot be loaded', async () => {
    fetch.mockReturnValueOnce(json({ error: 'boom' }, false, 500));
    render(<Ex1Page />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Không tải được danh sách reel');
  });

  it('shows an error when endorse fails and keeps the old count', async () => {
    fetch.mockReturnValueOnce(json(reels)).mockReturnValueOnce(json({ error: 'Reel not found' }, false, 404));
    render(<Ex1Page />);
    const article = await screen.findByRole('article', { name: reels[0].title });
    const endorse = article.querySelector('button:not([aria-pressed])');
    await userEvent.click(endorse);
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa ghi nhận lượt ủng hộ');
    expect(endorse).toHaveTextContent('2');
  });
});
