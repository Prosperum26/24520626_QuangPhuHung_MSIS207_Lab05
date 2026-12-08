import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ReelCard from './ReelCard.jsx';

const reel = {
  _id: 'r1',
  title: 'Himass handcam: M416 spray, Erangel',
  player: 'Himass',
  stage: 'Grand Final',
  videoUrl: '/reels/clip-1.mp4',
  recordedAt: '2026-09-23T14:41:58.000Z',
  telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 },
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
  cleanup(); // unmount trước khi gỡ stub, nếu không cleanup gọi IntersectionObserver đã bị gỡ
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const intersect = (isIntersecting) => act(async () => observer.callback([{ isIntersecting }]));
const renderCard = (props = {}) => render(<ReelCard reel={reel} endorsed={false} onEndorse={() => {}} {...props} />);

describe('ReelCard (H1-04)', () => {
  it('observes its container with threshold 0.75', () => {
    renderCard();
    expect(observer.options).toEqual({ threshold: 0.75 });
    expect(observer.observe).toHaveBeenCalledTimes(1);
  });

  it('plays in view and pauses out of view', async () => {
    renderCard();
    await intersect(true);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    await intersect(false);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = renderCard();
    unmount();
    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });

  it('guards video.play() and falls back to muted when autoplay is blocked', async () => {
    HTMLMediaElement.prototype.play.mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'));
    const { container } = renderCard();
    await intersect(true);
    expect(container.querySelector('video').muted).toBe(true);
  });

  it('play button reflects playback with aria-pressed', () => {
    const { container } = renderCard();
    const button = screen.getByRole('button', { name: 'Phát video' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.play(container.querySelector('video'));
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders the telemetry HUD', () => {
    renderCard();
    expect(screen.getByRole('group', { name: 'Telemetry' })).toHaveTextContent('NOMINAL');
  });

  it('endorse button shows the count, aria-pressed and calls onEndorse', async () => {
    const onEndorse = vi.fn();
    const { rerender } = renderCard({ onEndorse });
    const button = screen.getByRole('button', { name: /Ký kháng nghị/ });
    expect(button).toHaveTextContent('3');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(onEndorse).toHaveBeenCalledWith('r1');

    rerender(<ReelCard reel={{ ...reel, endorsements: 4 }} endorsed onEndorse={onEndorse} />);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveTextContent('4');
  });

  it('ticker repeats once for the loop; the copy is hidden from screen readers', () => {
    renderCard();
    const copies = screen.getAllByText(/Grand Final/, { selector: '[data-ticker] span' });
    expect(copies).toHaveLength(2);
    expect(copies[0]).not.toHaveAttribute('aria-hidden');
    expect(copies[1]).toHaveAttribute('aria-hidden', 'true');
  });
});
