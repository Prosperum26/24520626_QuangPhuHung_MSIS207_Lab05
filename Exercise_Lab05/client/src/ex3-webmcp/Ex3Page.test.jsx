import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createModelContext } from './modelContextShim.js';
import Ex3Page from './Ex3Page.jsx';

const fake = vi.hoisted(() => ({ user: null }));
vi.mock('../ex2-realtime/firebase.js', () => ({ signInWithGoogle: vi.fn(), signOutUser: vi.fn() }));
vi.mock('../ex2-realtime/useAuthUser.js', () => ({ useAuthUser: () => fake.user }));

const reels = [
  { _id: 'r1', title: 'Himass M416', tag: 'Himass', videoUrl: '/reels/clip-1.mp4', fps: 60, verticalRecoilDeg: 14.2, endorsements: 3 },
  { _id: 'r2', title: 'TanVuu Beryl', tag: 'TanVuu', videoUrl: '/reels/clip-2.mp4', fps: 59.8, verticalRecoilDeg: 16.1, endorsements: 0 },
];
const json = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
const user = { uid: 'u1', displayName: 'Hung', getIdToken: async () => 'id-token-123' };

let mc;
beforeEach(() => {
  fake.user = null;
  mc = createModelContext();
  Object.defineProperty(navigator, 'modelContext', { value: mc, configurable: true });
  vi.stubGlobal('fetch', vi.fn(() => json(reels)));
});
afterEach(() => {
  cleanup();
  delete navigator.modelContext;
  vi.unstubAllGlobals();
});

async function callAsAgent(tool, args) {
  await userEvent.selectOptions(screen.getByRole('combobox', { name: /chọn tool/i }), tool);
  const box = screen.getByRole('textbox', { name: /tham số/i });
  await userEvent.clear(box);
  await userEvent.click(box);
  await userEvent.paste(JSON.stringify(args));
  await userEvent.click(screen.getByRole('button', { name: /gọi tool/i }));
}

describe('Ex3Page (agent bench)', () => {
  it('lists the 3 registered tools with read-only / needs-consent labels', async () => {
    render(<Ex3Page />);
    const list = await screen.findByRole('list', { name: /tool đang đăng ký/i });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((li) => li.querySelector('h4').textContent)).toEqual([
      'searchEvidenceClips',
      'sendSupportMessage',
      'mutateReelTelemetry',
    ]);
    expect(items[0]).toHaveTextContent(/chỉ đọc/i);
    expect(items[1]).toHaveTextContent(/cần xác nhận/i);
  });

  it('runs a read-only tool and shows the result in the live log, without a dialog', async () => {
    render(<Ex3Page />);
    await screen.findByText('2 reel đã tải');
    await callAsAgent('searchEvidenceClips', { player: 'TanVuu' });
    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
    expect(await within(log).findByText(/TanVuu Beryl/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('a mutation tool stops at the consent dialog; cancel → error in log, no POST', async () => {
    fake.user = user;
    render(<Ex3Page />);
    await screen.findByText('2 reel đã tải');
    await callAsAgent('sendSupportMessage', { roomId: 'hen-ho', message: 'Agent xin chào' });

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Agent xin chào');
    await userEvent.click(within(dialog).getByRole('button', { name: /huỷ/i }));

    expect(await within(screen.getByRole('log')).findByText(/Action canceled by user/)).toBeInTheDocument();
    expect(fetch.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
  });

  it('approve → POST with role agent, result in log', async () => {
    fake.user = user;
    render(<Ex3Page />);
    await screen.findByText('2 reel đã tải');
    fetch.mockReturnValueOnce(json({ _id: 'm1', roomId: 'hen-ho', role: 'agent' }, 201));
    await callAsAgent('sendSupportMessage', { roomId: 'hen-ho', message: 'Agent xin chào' });
    await userEvent.click(await screen.findByRole('button', { name: /đồng ý/i }));

    expect(await within(screen.getByRole('log')).findByText(/"_id": "m1"/)).toBeInTheDocument();
    const post = fetch.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(JSON.parse(post[1].body)).toEqual({ text: 'Agent xin chào', role: 'agent' });
  });

  it('invalid JSON arguments are reported in the log', async () => {
    render(<Ex3Page />);
    await screen.findByText('2 reel đã tải');
    const box = screen.getByRole('textbox', { name: /tham số/i });
    await userEvent.clear(box);
    await userEvent.type(box, 'not json');
    await userEvent.click(screen.getByRole('button', { name: /gọi tool/i }));
    expect(await within(screen.getByRole('log')).findByText(/JSON/)).toBeInTheDocument();
  });

  it('leaving the page unregisters every tool (no ghost tools)', async () => {
    const { unmount } = render(<Ex3Page />);
    await screen.findByText('2 reel đã tải');
    expect(mc.listTools()).toHaveLength(3);
    unmount();
    expect(mc.listTools()).toEqual([]);
  });

  it('explains when the browser has no navigator.modelContext', () => {
    delete navigator.modelContext;
    render(<Ex3Page />);
    expect(screen.getByText(/không có navigator\.modelContext/i)).toBeInTheDocument();
  });
});
