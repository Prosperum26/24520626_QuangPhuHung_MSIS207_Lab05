import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppDispatchContext, AppProvider } from './AppProvider.jsx';
import ThemeToggle from './ThemeToggle.jsx';

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe('ThemeToggle', () => {
  it('toggles <html data-theme> on click', async () => {
    render(<AppProvider><ThemeToggle /></AppProvider>);
    expect(document.documentElement.dataset.theme).toBe('dark');
    await userEvent.click(screen.getByRole('button'));
    expect(document.documentElement.dataset.theme).toBe('light');
    await userEvent.click(screen.getByRole('button'));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('is a real button with both labels in the DOM (CSS hides the wrong one)', () => {
    render(<AppProvider><ThemeToggle /></AppProvider>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveTextContent('Chuyển sang nền sáng');
    expect(button).toHaveTextContent('Chuyển sang nền tối');
  });

  // Đảm bảo split context: ThemeToggle chỉ cần AppDispatchContext. Nếu nó đọc AppStateContext
  // (useAppState) thì sẽ ném lỗi ở đây, và trên app thật sẽ render lại mỗi khi đổi trang.
  // Không dùng <Profiler onRender> để kiểm vì onRender không được gọi khi update đến từ context.
  it('renders and dispatches with only the dispatch context', async () => {
    const dispatch = vi.fn();
    render(
      <AppDispatchContext.Provider value={dispatch}>
        <ThemeToggle />
      </AppDispatchContext.Provider>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(dispatch).toHaveBeenCalledWith({ type: 'TOGGLE_THEME' });
  });
});
