import { Bot, LogIn, LogOut, Play } from 'lucide-react';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { fetchReels } from '../ex1-reels/reelsApi.js';
import { signInWithGoogle, signOutUser } from '../ex2-realtime/firebase.js';
import { useAuthUser } from '../ex2-realtime/useAuthUser.js';
import ConsentDialog from './ConsentDialog.jsx';
import styles from './Ex3Page.module.css';
import { useEvidenceMcp } from './useEvidenceMcp.js';
import { useWebMcpChatTools } from './useWebMcpChatTools.js';

// Ex 3: "Agent bench". Trang đăng ký 3 tool WebMCP khi mount và gỡ khi rời trang.
// Khung bên phải giả lập một agent trình duyệt gọi navigator.modelContext.callTool (shim, xem modelContextShim.js).

const examplesFor = (reels) => ({
  searchEvidenceClips: { player: 'Himass' },
  sendSupportMessage: { roomId: 'community-appeal', message: 'Agent: đề nghị xem lại clip M416 của Himass' },
  mutateReelTelemetry: { reelId: reels[0]?._id ?? '<reelId từ searchEvidenceClips>', fps: 59.9 },
});
const pretty = (value) => JSON.stringify(value, null, 2);

const noTools = [];
const subscribeNothing = () => () => {};
function useRegisteredTools() {
  const mc = 'modelContext' in navigator ? navigator.modelContext : null;
  return useSyncExternalStore(mc?.listTools ? mc.subscribe : subscribeNothing, mc?.listTools ?? (() => noTools));
}

export default function Ex3Page() {
  const user = useAuthUser();
  const [reels, setReels] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [toolName, setToolName] = useState('searchEvidenceClips');
  const [argsText, setArgsText] = useState(pretty(examplesFor([]).searchEvidenceClips));
  const [log, setLog] = useState([]);
  const [running, setRunning] = useState(false);
  const tools = useRegisteredTools();
  const supported = 'modelContext' in navigator;

  useEffect(() => {
    const controller = new AbortController();
    fetchReels(controller.signal)
      .then(setReels)
      .catch(() => {
        if (!controller.signal.aborted) setLoadError('Không tải được danh sách reel. Kiểm tra server ở cổng 3001.');
      });
    return () => controller.abort();
  }, []);

  const onReelUpdated = useCallback((updated) => {
    setReels((prev) => prev.map((r) => (r._id === updated._id ? { ...r, ...updated } : r)));
  }, []);

  useEvidenceMcp(reels); // Ex 3.1
  useWebMcpChatTools({ user, onReelUpdated }); // Ex 3.2 + Challenge D

  const addLog = (entry) => setLog((prev) => [{ id: prev.length + 1, at: new Date(), ...entry }, ...prev]);

  function chooseTool(name) {
    setToolName(name);
    setArgsText(pretty(examplesFor(reels)[name] ?? {}));
  }

  async function handleCall(event) {
    event.preventDefault();
    let args;
    try {
      args = JSON.parse(argsText);
    } catch (err) {
      addLog({ tool: toolName, ok: false, output: `Tham số không phải JSON hợp lệ: ${err.message}` });
      return;
    }
    setRunning(true);
    try {
      const result = await navigator.modelContext.callTool(toolName, args);
      addLog({ tool: toolName, ok: true, output: pretty(result) });
    } catch (err) {
      addLog({ tool: toolName, ok: false, output: err.message });
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.kicker}>Exercise 3 · Sprint 3</p>
        <h2 className={styles.title}>Agent bench</h2>
        <p className={styles.intro}>
          Trang này đăng ký 3 tool WebMCP qua <code>navigator.modelContext</code>. Tool chỉ đọc chạy ngay; tool có ghi
          dừng lại chờ bạn xác nhận trong hộp thoại rồi mới gửi request.
        </p>
        <div className={styles.account}>
          {user === undefined && <span className={styles.muted}>Đang kiểm tra đăng nhập…</span>}
          {user === null && (
            <button type="button" className={styles.secondary} onClick={() => signInWithGoogle().catch(() => {})}>
              <LogIn size={16} aria-hidden="true" /> Đăng nhập Google (cần cho tool có ghi)
            </button>
          )}
          {user && (
            <>
              <span>
                Agent thao tác dưới tên <strong>{user.displayName ?? user.email ?? 'Ẩn danh'}</strong>
              </span>
              <button type="button" className={styles.secondary} onClick={() => signOutUser()}>
                <LogOut size={16} aria-hidden="true" /> Đăng xuất
              </button>
            </>
          )}
        </div>
      </header>

      {!supported && (
        <p role="alert" className={styles.error}>
          Trình duyệt không có navigator.modelContext và shim chưa được cài, nên không có tool nào được đăng ký.
        </p>
      )}

      <section className={styles.tools} aria-labelledby="ex3-tools">
        <h3 id="ex3-tools" className={styles.sectionTitle}>Tool đã đăng ký ({tools.length})</h3>
        <ul className={styles.toolList} aria-label="Tool đang đăng ký">
          {tools.map((t) => (
            <li key={t.name} className={styles.tool} data-readonly={t.readOnlyHint || undefined}>
              <h4 className={styles.toolName}>{t.name}</h4>
              <span className={styles.badge}>{t.readOnlyHint ? 'Chỉ đọc' : 'Có ghi · cần xác nhận'}</span>
              <p className={styles.toolDesc}>{t.description}</p>
              <details>
                <summary>Schema tham số</summary>
                <pre className={styles.code}>{pretty(t.parameters)}</pre>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.console} aria-labelledby="ex3-console">
        <h3 id="ex3-console" className={styles.sectionTitle}>
          <Bot size={18} aria-hidden="true" /> Giả lập agent gọi tool
        </h3>
        <form className={styles.form} onSubmit={handleCall}>
          <label htmlFor="ex3-tool">Chọn tool</label>
          <select id="ex3-tool" className={styles.select} value={toolName} onChange={(e) => chooseTool(e.target.value)}>
            {tools.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
          <label htmlFor="ex3-args">Tham số (JSON)</label>
          <textarea
            id="ex3-args"
            className={styles.args}
            rows={6}
            spellCheck={false}
            value={argsText}
            onChange={(e) => setArgsText(e.target.value)}
          />
          <button type="submit" className={styles.primary} disabled={!supported || running}>
            <Play size={16} aria-hidden="true" /> Gọi tool như agent
          </button>
        </form>

        <ol className={styles.log} role="log" aria-live="polite" aria-label="Nhật ký agent">
          {log.length === 0 && <li className={styles.muted}>Chưa gọi tool nào.</li>}
          {log.map((entry) => (
            <li key={entry.id} className={styles.entry} data-ok={entry.ok}>
              <p className={styles.entryHead}>
                <code>{entry.tool}</code> · {entry.ok ? 'thành công' : 'lỗi'} ·{' '}
                <time dateTime={entry.at.toISOString()}>{entry.at.toLocaleTimeString('vi-VN')}</time>
              </p>
              <pre className={styles.code}>{entry.output}</pre>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.reels} aria-labelledby="ex3-reels">
        <h3 id="ex3-reels" className={styles.sectionTitle}>Dữ liệu tool đọc và sửa</h3>
        {loadError ? (
          <p role="alert" className={styles.error}>{loadError}</p>
        ) : (
          <p className={styles.muted}>{`${reels.length} reel đã tải`}</p>
        )}
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">reelId</th>
                <th scope="col">Tiêu đề</th>
                <th scope="col">Người chơi</th>
                <th scope="col">FPS</th>
                <th scope="col">Recoil (°)</th>
              </tr>
            </thead>
            <tbody>
              {reels.map((r) => (
                <tr key={r._id}>
                  <td><code>{r._id}</code></td>
                  <td>{r.title}</td>
                  <td>{r.tag}</td>
                  <td>{r.fps}</td>
                  <td>{r.verticalRecoilDeg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConsentDialog />
    </div>
  );
}
