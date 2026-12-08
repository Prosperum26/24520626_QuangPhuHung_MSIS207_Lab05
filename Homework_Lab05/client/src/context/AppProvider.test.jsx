import { render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProvider, useAppDispatch, useAppState } from './AppProvider.jsx';

function ThemeProbe() {
  const { theme } = useAppState();
  const dispatch = useAppDispatch();
  return (
    <button type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      {theme}
    </button>
  );
}

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe('AppProvider (H0-02)', () => {
  it('provides state and dispatch', async () => {
    render(<AppProvider><ThemeProbe /></AppProvider>);
    const button = screen.getByRole('button');
    expect(button).toHaveTextContent('dark');
    await userEvent.click(button);
    expect(button).toHaveTextContent('light');
  });

  it('syncs theme to <html data-theme>', async () => {
    render(<AppProvider><ThemeProbe /></AppProvider>);
    expect(document.documentElement.dataset.theme).toBe('dark');
    await userEvent.click(screen.getByRole('button'));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('hooks throw outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useAppState())).toThrow('useAppState must be used inside <AppProvider>');
    expect(() => renderHook(() => useAppDispatch())).toThrow('useAppDispatch must be used inside <AppProvider>');
    vi.restoreAllMocks();
  });
});
