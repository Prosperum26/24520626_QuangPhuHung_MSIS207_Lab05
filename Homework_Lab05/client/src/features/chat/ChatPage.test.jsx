import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../context/AppProvider.jsx';

const fake = vi.hoisted(() => ({ user: null, history: {}, signals: [], posted: [], postImpl: null, status: 'connected' }));
vi.mock('./chatApi.js', () => ({
  fetchMessages: async (roomId, signal) => {
    fake.signals.push([roomId, signal]);
    return fake.history[roomId] ?? [];
  },
  postMessage: (roomId, text, token) => fake.postImpl(roomId, text, token),
}));
vi.mock('./useRealtimeRoom.js', () => ({ useRealtimeRoom: () => fake.status }));
vi.mock('../../lib/useAuthUser.js', () => ({ useAuthUser: () => fake.user }));
vi.mock('../../lib/firebase.js', () => ({ auth: {}, getIdToken: async () => 'tok', signInWithGoogle: async () => {} }));
const { ApiError } = await import('../../lib/api.js');
const { default: ChatPage } = await import('./ChatPage.jsx');

const m = (id, roomId, text, senderName = 'Hung') => ({ _id: id, roomId, text, senderName, createdAt: '2026-12-08T10:00:00Z' });

beforeEach(() => {
  fake.user = null;
  fake.signals = [];
  fake.posted = [];
  fake.status = 'connected';
  fake.history = {
    'community-appeal': [m('a1', 'community-appeal', 'Clip 1 quay trước ban 12 giây')],
    'hen-ho': [m('h1', 'hen-ho', 'Khiem: xoay góc B', 'Khiem')],
  };
  fake.postImpl = async (roomId, text) => {
    fake.posted.push([roomId, text]);
    return m('new', roomId, text, 'Tester');
  };
});
afterEach(cleanup);

const renderPage = () => render(<AppProvider><ChatPage /></AppProvider>);
const log = () => screen.getByRole('log', { name: /Tin nhắn/ });

describe('ChatPage (H3-05)', () => {
  it('lists both rooms and marks the active one', () => {
    renderPage();
    const rooms = screen.getByRole('navigation', { name: 'Phòng chat' });
    const buttons = within(rooms).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual([
      expect.stringContaining('Community Appeal Hub'),
      expect.stringContaining('Hen Ho Nhung Khong Yeu'),
    ]);
    expect(buttons[0]).toHaveAttribute('aria-current', 'true');
  });

  it('loads the active room history', async () => {
    renderPage();
    expect(await within(log()).findByText('Clip 1 quay trước ban 12 giây')).toBeInTheDocument();
  });

  it('switching room aborts the old request and loads the new room only', async () => {
    renderPage();
    await within(log()).findByText(/Clip 1/);
    await userEvent.click(screen.getByRole('button', { name: /Hen Ho Nhung Khong Yeu/ }));
    expect(await within(log()).findByText('Khiem: xoay góc B')).toBeInTheDocument();
    expect(within(log()).queryByText(/Clip 1/)).not.toBeInTheDocument();
    expect(fake.signals[0][1].aborted).toBe(true);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Hen Ho Nhung Khong Yeu');
  });

  it('drawer toggle exposes aria-expanded and aria-controls', async () => {
    renderPage();
    const toggle = screen.getByRole('button', { name: 'Danh sách phòng' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'chat-drawer');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById('chat-drawer')).toHaveAttribute('data-open', 'true');
    // Chọn phòng trên màn hình hẹp thì drawer tự đóng.
    await userEvent.click(screen.getByRole('button', { name: /Hen Ho Nhung Khong Yeu/ }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('asks to sign in before sending when signed out', () => {
    renderPage();
    expect(screen.getByRole('textbox', { name: 'Tin nhắn' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Đăng nhập Google để gửi tin' })).toBeInTheDocument();
  });

  it('sends a message with the ID token, shows it once and clears the box', async () => {
    fake.user = { uid: 'u1' };
    renderPage();
    await within(log()).findByText(/Clip 1/);
    const box = screen.getByRole('textbox', { name: 'Tin nhắn' });
    await userEvent.type(box, 'Ủng hộ kháng nghị');
    await userEvent.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(fake.posted).toEqual([['community-appeal', 'Ủng hộ kháng nghị']]);
    expect(await within(log()).findAllByText('Ủng hộ kháng nghị')).toHaveLength(1);
    expect(box).toHaveValue('');
  });

  it('does not send an empty message', async () => {
    fake.user = { uid: 'u1' };
    renderPage();
    expect(screen.getByRole('button', { name: 'Gửi' })).toBeDisabled();
  });

  it('shows a clear error when the server refuses the message', async () => {
    fake.user = { uid: 'u1' };
    fake.postImpl = async () => {
      throw new ApiError(429, 'Too many requests');
    };
    renderPage();
    await userEvent.type(screen.getByRole('textbox', { name: 'Tin nhắn' }), 'spam');
    await userEvent.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Gửi quá nhanh');
    expect(screen.getByRole('textbox', { name: 'Tin nhắn' })).toHaveValue('spam');
  });

  it('shows the realtime connection state', () => {
    fake.status = 'disabled';
    renderPage();
    expect(screen.getByText(/Chưa cấu hình Pusher/)).toBeInTheDocument();
  });
});
