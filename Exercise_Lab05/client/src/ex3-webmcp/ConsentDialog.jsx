import { ShieldAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { setConsentHandler } from './consentBridge.js';
import styles from './ConsentDialog.module.css';

const canceled = () => new Error('Action canceled by user');

/**
 * Ex 3.2: cổng xác nhận của con người (Human-in-the-Loop) cho mọi tool có ghi dữ liệu.
 * <dialog> gốc mở bằng showModal(): chặn tương tác phía sau, giữ focus, Esc = huỷ.
 * Hiển thị đúng tool và tham số agent định gửi, để người dùng biết mình đang duyệt cái gì.
 */
export default function ConsentDialog() {
  const [pending, setPending] = useState(null);
  const pendingRef = useRef(null);
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    setConsentHandler(
      (request) =>
        new Promise((resolve, reject) => {
          pendingRef.current?.reject(canceled()); // yêu cầu cũ chưa trả lời thì coi như huỷ
          pendingRef.current = { ...request, resolve, reject };
          setPending(pendingRef.current);
        }),
    );
    return () => {
      setConsentHandler(null);
      pendingRef.current?.reject(canceled());
      pendingRef.current = null;
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!pending || !dialog) return;
    if (!dialog.open) dialog.showModal();
    cancelRef.current?.focus(); // nút an toàn nhận focus trước
  }, [pending]);

  function settle(approved) {
    const entry = pendingRef.current;
    if (!entry) return;
    pendingRef.current = null;
    dialogRef.current?.close();
    setPending(null);
    if (approved) entry.resolve(true);
    else entry.reject(canceled());
  }

  if (!pending) return null;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="consent-title"
      aria-describedby="consent-reason"
      onCancel={(e) => {
        e.preventDefault();
        settle(false);
      }}
    >
      <h2 id="consent-title" className={styles.title}>
        <ShieldAlert size={22} aria-hidden="true" /> Xác nhận thao tác của agent
      </h2>
      <p id="consent-reason" className={styles.reason}>
        {pending.reason ?? 'Agent muốn thay đổi dữ liệu.'}
      </p>
      <p className={styles.label}>
        Tool <code>{pending.tool}</code> sẽ chạy với dữ liệu:
      </p>
      <pre className={styles.args}>{JSON.stringify(pending.args, null, 2)}</pre>
      <div className={styles.actions}>
        <button ref={cancelRef} type="button" className={styles.cancel} onClick={() => settle(false)}>
          Huỷ
        </button>
        <button type="button" className={styles.approve} onClick={() => settle(true)}>
          Đồng ý
        </button>
      </div>
    </dialog>
  );
}
