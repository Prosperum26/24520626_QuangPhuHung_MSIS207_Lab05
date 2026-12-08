import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../context/AppProvider.jsx';
import App from '../App.jsx';

// Cố định trường hợp chưa có .env, để test không phụ thuộc máy đang chạy.
vi.mock('../lib/firebase.js', () => ({ auth: null, signInWithGoogle: () => {}, signOutUser: () => {} }));

function renderApp(path = '/') {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[path]}><App /></MemoryRouter>
    </AppProvider>,
  );
}

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe('AppShell (H0-07)', () => {
  it('shows the case title and one nav link per homework', () => {
    renderApp();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('#JusticeForHimassTanVuu');
    const nav = screen.getByRole('navigation', { name: 'Homework' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/reels', '/copilot', '/chat']);
  });

  it('marks the current segment with aria-current', () => {
    renderApp('/copilot');
    const nav = screen.getByRole('navigation', { name: 'Homework' });
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveAttribute('href', '/copilot');
  });

  it('theme button toggles light mode with aria-pressed', async () => {
    renderApp();
    const toggle = screen.getByRole('button', { name: 'Giao diện sáng' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('sign-in button is disabled and explains why when Firebase is not configured', () => {
    renderApp();
    const button = screen.getByRole('button', { name: 'Đăng nhập Google' });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription('Chưa cấu hình Firebase trong .env');
  });
});
