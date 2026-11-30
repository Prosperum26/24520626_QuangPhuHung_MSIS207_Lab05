import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../ex0-split-context/AppProvider.jsx';
import Ex2Page from './Ex2Page.jsx';

const fake = vi.hoisted(() => ({ user: null, onMessage: null, rooms: [] }));
vi.mock('./firebase.js', () => ({ signInWithGoogle: vi.fn(), signOutUser: vi.fn() }));
vi.mock('./useAuthUser.js', () => ({ useAuthUser: () => fake.user }));
// Hook realtime giả: nhớ phòng đang nghe và cho test bơm tin "từ Pusher" vào reducer.
vi.mock('./useRealtimeRoom.js', async () => {
  const { useEffect } = await import('react');
  const { useAppDispatch } = await import('../ex0-split-context/AppProvider.jsx');
  return {
    useRealtimeRoom: (roomId) => {
      const dispatch = useAppDispatch();
      useEffect(() => {
        fake.rooms.push(roomId);
        fake.onMessage = (m) => dispatch({ type: 'APPEND_MESSAGE', payload: m });
      }, [roomId, dispatch]);
      return 'connected';
    },
  };
});

const msg = (id, extra = {}) => ({
  _id: id,
  roomId: 'community-appeal',
  senderUid: 'u2',
  senderName: 'Lan',
  role: 'human',
  text: `tin ${id}`,
  createdAt: '2026-11-30T08:00:00.000Z',
  ...extra,
});
const json = (body, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
const user = { uid: 'u1', displayName: 'Hung', getIdToken: vi.fn(async () => 'id-token-123') };
const renderPage = () => render(<AppProvider><Ex2Page /></AppProvider>);

beforeEach(() => {
  fake.user = null;
  fake.rooms = [];
  vi.stubGlobal('fetch', vi.fn(() => json([])));
});
afterEach(() => {
  cleanup(); // unmount trước khi gỡ stub fetch (xem Ex1Page.test.jsx)
  vi.unstubAllGlobals();
});

describe('Ex2Page', () => {
  it('loads the history of the active room into the live region', async () => {
    fetch.mockReturnValueOnce(json([msg('a'), msg('b')]));
    renderPage();
    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
    expect(await within(log).findByText('tin a')).toBeInTheDocument();
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/v2\/rooms\/community-appeal\/messages$/);
  });

  it('locks the composer and offers Google sign-in when signed out', () => {
    renderPage();
    expect(screen.getByRole('textbox', { name: /tin nhắn/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /gửi/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /đăng nhập google/i })).toBeInTheDocument();
  });

  it('sends the message with a Bearer ID token and shows it once', async () => {
    fake.user = user;
    renderPage();
    await act(async () => {});
    const sent = msg('c', { senderUid: 'u1', senderName: 'Hung', text: 'xin chào phòng' });
    fetch.mockReturnValueOnce(json(sent, 201));

    await userEvent.type(screen.getByRole('textbox', { name: /tin nhắn/i }), 'xin chào phòng');
    await userEvent.click(screen.getByRole('button', { name: /gửi/i }));

    const [url, init] = fetch.mock.calls.at(-1);
    expect(url).toMatch(/\/api\/v2\/rooms\/community-appeal\/messages$/);
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer id-token-123');
    expect(JSON.parse(init.body)).toEqual({ text: 'xin chào phòng' });

    // Pusher cũng đẩy về đúng tin đó: không được hiện hai lần.
    act(() => fake.onMessage(sent));
    expect(within(screen.getByRole('log')).getAllByText('xin chào phòng')).toHaveLength(1);
    expect(screen.getByRole('textbox', { name: /tin nhắn/i })).toHaveValue('');
  });

  it('labels agent-initiated messages (Ex 3.2)', async () => {
    fetch.mockReturnValueOnce(json([msg('h'), msg('g', { role: 'agent', text: 'tin của agent' })]));
    renderPage();
    const log = screen.getByRole('log');
    const agentMsg = (await within(log).findByText('tin của agent')).closest('li');
    expect(agentMsg).toHaveTextContent(/Agent · đã duyệt/);
    expect(within(log).getByText('tin h').closest('li')).not.toHaveTextContent(/Agent/);
  });

  it('shows messages pushed by Pusher in the live region', async () => {
    renderPage();
    await act(async () => {});
    act(() => fake.onMessage(msg('p', { text: 'tin từ pusher' })));
    expect(within(screen.getByRole('log')).getByText('tin từ pusher')).toBeInTheDocument();
  });

  it('switching room loads that room and listens to it', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: /hẹn hò/i }));
    expect(screen.getByRole('button', { name: /hẹn hò/i })).toHaveAttribute('aria-pressed', 'true');
    expect(fetch.mock.calls.at(-1)[0]).toMatch(/\/rooms\/hen-ho\/messages$/);
    expect(fake.rooms).toEqual(['community-appeal', 'hen-ho']);
  });

  it('shows an alert when sending fails', async () => {
    fake.user = user;
    renderPage();
    await act(async () => {});
    fetch.mockReturnValueOnce(json({ error: 'Unauthorized' }, 401));
    await userEvent.type(screen.getByRole('textbox', { name: /tin nhắn/i }), 'hi');
    await userEvent.click(screen.getByRole('button', { name: /gửi/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/401/);
  });
});
