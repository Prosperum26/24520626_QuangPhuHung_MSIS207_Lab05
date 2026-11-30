import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ReelCard from './ReelCard.jsx';

const reel = {
  _id: 'r1',
  title: 'Himass handcam: spray M416 Erangel',
  tag: 'Himass',
  videoUrl: '/reels/clip-1.mp4',
  fps: 60,
  verticalRecoilDeg: 14.2,
  endorsements: 3,
};

// jsdom không có IntersectionObserver và không phát media: giả lập cả hai.
let observer;
beforeEach(() => {
  observer = null;
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn(function (callback, options) {
      observer = { callback, options, observe: vi.fn(), disconnect: vi.fn() };
      return observer;
    }),
  );
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => {
  cleanup(); // unmount trước khi gỡ stub (xem Ex1Page.test.jsx)
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const intersect = (isIntersecting) => act(async () => observer.callback([{ isIntersecting }]));

describe('ReelCard', () => {
  it('observes its container with threshold 0.75', () => {
    render(<ReelCard reel={reel} onEndorse={() => {}} />);
    expect(observer.options).toEqual({ threshold: 0.75 });
    expect(observer.observe).toHaveBeenCalledTimes(1);
  });

  it('plays when it enters the viewport and pauses when it leaves', async () => {
    render(<ReelCard reel={reel} onEndorse={() => {}} />);
    await intersect(true);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    await intersect(false);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(<ReelCard reel={reel} onEndorse={() => {}} />);
    unmount();
    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });

  it('falls back to muted when autoplay is blocked', async () => {
    HTMLMediaElement.prototype.play.mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'));
    const { container } = render(<ReelCard reel={reel} onEndorse={() => {}} />);
    expect(container.querySelector('video').muted).toBe(false);
    await intersect(true);
    expect(container.querySelector('video').muted).toBe(true);
  });

  it('play button reflects playback with aria-pressed', () => {
    const { container } = render(<ReelCard reel={reel} onEndorse={() => {}} />);
    const button = screen.getByRole('button', { name: 'Phát video' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.play(container.querySelector('video'));
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows the endorsement count and calls onEndorse with the reel id', async () => {
    const onEndorse = vi.fn();
    render(<ReelCard reel={reel} onEndorse={onEndorse} />);
    const button = screen.getByRole('button', { name: /Ủng hộ/ });
    expect(button).toHaveTextContent('3');
    await userEvent.click(button);
    expect(onEndorse).toHaveBeenCalledWith('r1');
  });

  it('shows telemetry in the ticker; the loop copy is hidden from screen readers', () => {
    render(<ReelCard reel={reel} onEndorse={() => {}} />);
    const copies = screen.getAllByText(/60\.0 fps/);
    expect(copies).toHaveLength(2);
    expect(copies[0]).not.toHaveAttribute('aria-hidden');
    expect(copies[1]).toHaveAttribute('aria-hidden', 'true');
  });
});
