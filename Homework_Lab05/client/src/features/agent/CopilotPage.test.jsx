import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setConsentHandler } from './consentBridge.js';
import { createModelContext } from './modelContextShim.js';

const REEL = { _id: '0123456789abcdef01234567', title: 'Himass handcam', player: 'Himass', telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 } };
const fake = vi.hoisted(() => ({ appeals: [], signal: null, staged: [] }));
vi.mock('./agentApi.js', () => ({
  fetchTelemetry: async (reelId) => ({ reelId, badge: 'NOMINAL' }),
  fetchBanTimeline: async (reelId) => ({ reelId, deltaMs: 12000 }),
  stageAppeal: async (body) => {
    const appeal = { _id: `ap${fake.appeals.length + 1}`, reelId: body.reelId, summary: body.summary, status: 'staged', createdAt: '2026-12-08T10:00:00Z' };
    fake.staged.push(appeal);
    return appeal;
  },
  fetchAppeals: async (signal) => {
    fake.signal = signal;
    return [...fake.staged].reverse().concat(fake.appeals);
  },
}));
vi.mock('../reels/reelsApi.js', () => ({ fetchReels: async () => [REEL] }));
vi.mock('../../lib/useAuthUser.js', () => ({ useAuthUser: () => ({ uid: 'u1', getIdToken: async () => 'tok' }) }));
const { default: CopilotPage } = await import('./CopilotPage.jsx');

beforeEach(() => {
  fake.appeals = [{ _id: 'old', reelId: REEL._id, summary: 'Nháp cũ đã lưu trước đó cho clip Himass', status: 'staged', createdAt: '2026-12-01T10:00:00Z' }];
  fake.staged = [];
  Object.defineProperty(navigator, 'modelContext', { value: createModelContext(), configurable: true });
  setConsentHandler(async () => true);
});
afterEach(() => {
  cleanup();
  setConsentHandler(null);
  delete navigator.modelContext;
});

const run = async (tool, args) => {
  await userEvent.selectOptions(screen.getByLabelText('Tool'), tool);
  const box = screen.getByLabelText('Tham số (JSON)');
  await userEvent.clear(box);
  await userEvent.click(box);
  await userEvent.paste(JSON.stringify(args));
  await userEvent.click(screen.getByRole('button', { name: 'Chạy tool' }));
};

describe('CopilotPage (H2-06)', () => {
  it('lists the registered tools and marks which need approval', async () => {
    render(<CopilotPage />);
    const list = screen.getByRole('list', { name: 'Tool agent đang thấy' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(within(list).getAllByText('Chỉ đọc')).toHaveLength(2);
    expect(within(list).getByText('Cần bạn duyệt')).toBeInTheDocument();
  });

  it('runs a read-only tool and logs the result', async () => {
    render(<CopilotPage />);
    await run('queryEvidenceTelemetry', { reelId: REEL._id });
    expect(await within(screen.getByRole('log')).findByText(/"badge": "NOMINAL"/)).toBeInTheDocument();
  });

  it('logs invalid JSON without calling the tool', async () => {
    render(<CopilotPage />);
    await userEvent.selectOptions(screen.getByLabelText('Tool'), 'compareBanTimeline');
    const box = screen.getByLabelText('Tham số (JSON)');
    await userEvent.clear(box);
    await userEvent.type(box, 'not json');
    await userEvent.click(screen.getByRole('button', { name: 'Chạy tool' }));
    expect(within(screen.getByRole('log')).getByText(/JSON không hợp lệ/)).toBeInTheDocument();
  });

  it('shows staged appeals and adds a new one after an approved draft', async () => {
    render(<CopilotPage />);
    const staged = screen.getByRole('region', { name: 'Nháp kháng nghị đang chờ duyệt' });
    expect(await within(staged).findByText(/Nháp cũ/)).toBeInTheDocument();
    await run('draftCommunityAppeal', {
      reelId: REEL._id,
      summary: 'Clip quay 12 giây trước ban, fps 60 ổn định trong suốt pha bắn.',
      verifiedData: REEL.telemetry,
    });
    expect(await within(staged).findByText(/12 giây trước ban/)).toBeInTheDocument();
  });

  it('"Điền ví dụ" fills arguments from a real reel', async () => {
    render(<CopilotPage />);
    await screen.findByRole('button', { name: 'Điền ví dụ' });
    await userEvent.selectOptions(screen.getByLabelText('Tool'), 'draftCommunityAppeal');
    await userEvent.click(screen.getByRole('button', { name: 'Điền ví dụ' }));
    const args = JSON.parse(screen.getByLabelText('Tham số (JSON)').value);
    expect(args).toMatchObject({ reelId: REEL._id, verifiedData: REEL.telemetry });
  });

  it('aborts the appeals request on unmount', async () => {
    const { unmount } = render(<CopilotPage />);
    await screen.findByText(/Nháp cũ/);
    unmount();
    expect(fake.signal.aborted).toBe(true);
  });
});
