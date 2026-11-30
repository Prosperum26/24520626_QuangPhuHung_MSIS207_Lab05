import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ConsentDialog from './ConsentDialog.jsx';
import { requestConsent } from './consentBridge.js';

const ask = () => {
  let promise;
  act(() => {
    promise = requestConsent({ tool: 'sendSupportMessage', args: { roomId: 'hen-ho', message: 'Xin chào' }, reason: 'Đăng tin công khai' });
  });
  promise.catch(() => {}); // test tự kiểm reject; tránh cảnh báo unhandled
  return promise;
};

describe('ConsentDialog', () => {
  it('stays closed until a tool asks for consent', () => {
    render(<ConsentDialog />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the tool, the reason and the exact arguments', () => {
    render(<ConsentDialog />);
    ask();
    const dialog = screen.getByRole('dialog', { name: /xác nhận/i });
    expect(dialog).toHaveTextContent('sendSupportMessage');
    expect(dialog).toHaveTextContent('Đăng tin công khai');
    expect(dialog).toHaveTextContent('"message": "Xin chào"');
  });

  it('approve resolves and closes', async () => {
    render(<ConsentDialog />);
    const pending = ask();
    await userEvent.click(screen.getByRole('button', { name: /đồng ý/i }));
    await expect(pending).resolves.toBe(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('cancel rejects with "Action canceled by user"', async () => {
    render(<ConsentDialog />);
    const pending = ask();
    await userEvent.click(screen.getByRole('button', { name: /huỷ/i }));
    await expect(pending).rejects.toThrow('Action canceled by user');
  });

  it('Esc (dialog cancel event) rejects', async () => {
    render(<ConsentDialog />);
    const pending = ask();
    act(() => {
      screen.getByRole('dialog').dispatchEvent(new Event('cancel', { cancelable: true }));
    });
    await expect(pending).rejects.toThrow('Action canceled by user');
  });

  it('focuses Huỷ first so Enter does not approve by accident', () => {
    render(<ConsentDialog />);
    ask();
    expect(screen.getByRole('button', { name: /huỷ/i })).toHaveFocus();
  });

  it('unmounting while a request is pending rejects it', async () => {
    const { unmount } = render(<ConsentDialog />);
    const pending = ask();
    unmount();
    await expect(pending).rejects.toThrow('Action canceled by user');
  });
});
