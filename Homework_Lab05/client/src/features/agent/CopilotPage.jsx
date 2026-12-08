import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useAuthUser } from '../../lib/useAuthUser.js';
import { fetchReels } from '../reels/reelsApi.js';
import { fetchAppeals } from './agentApi.js';
import { useEvidenceMcp } from './useEvidenceMcp.js';
import styles from './CopilotPage.module.css';

const EMPTY = [];
const noop = () => () => {};

function exampleArgs(tool, reel) {
  if (!reel) return {};
  if (tool !== 'draftCommunityAppeal') return { reelId: reel._id };
  const { fps, verticalRecoilDeg } = reel.telemetry;
  return {
    reelId: reel._id,
    summary: `Clip handcam của ${reel.player} giữ ${fps} fps, độ giật dọc ${verticalRecoilDeg}° nằm trong ngưỡng bình thường; đề nghị xem lại án ban.`,
    verifiedData: reel.telemetry,
  };
}

// Homework 2: bàn điều khiển cho người xem agent đang được phép làm gì, và gọi thử từng tool.
export default function CopilotPage() {
  const user = useAuthUser();
  const [reloadKey, setReloadKey] = useState(0);
  const onAppealStaged = useCallback(() => setReloadKey((k) => k + 1), []);
  useEvidenceMcp({ user, onAppealStaged });

  // Danh sách tool lấy thẳng từ navigator.modelContext: thấy đúng cái agent thấy.
  const modelContext = 'modelContext' in navigator ? navigator.modelContext : null;
  const subscribe = useCallback((fn) => (modelContext ? modelContext.subscribe(fn) : noop()), [modelContext]);
  const tools = useSyncExternalStore(subscribe, () => modelContext?.listTools() ?? EMPTY);

  const [reels, setReels] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [tool, setTool] = useState('queryEvidenceTelemetry');
  const [argsText, setArgsText] = useState('{}');
  const [log, setLog] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchReels(controller.signal).then(setReels).catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchAppeals(controller.signal).then(setAppeals).catch(() => {});
    return () => controller.abort();
  }, [reloadKey]);

  const addLog = (entry) => setLog((prev) => [{ id: prev.length + 1, tool, ...entry }, ...prev]);

  async function runTool(event) {
    event.preventDefault();
    let args;
    try {
      args = JSON.parse(argsText);
    } catch {
      addLog({ ok: false, text: 'JSON không hợp lệ, tool không được gọi.' });
      return;
    }
    try {
      const result = await modelContext.callTool(tool, args);
      addLog({ ok: true, text: JSON.stringify(result, null, 2) });
    } catch (err) {
      addLog({ ok: false, text: err.message });
    }
  }

  return (
    <div className={styles.desk}>
      <aside className={styles.rail}>
        <h2 className={styles.heading}>Agent Copilot</h2>
        <p className={styles.note}>
          Đây là các tool trang đang mở cho AI agent qua WebMCP. Tool chỉ đọc chạy ngay; tool ghi luôn hỏi bạn trước.
        </p>
        {!modelContext && <p role="alert">Trình duyệt này không có navigator.modelContext.</p>}
        <ul aria-label="Tool agent đang thấy" className={styles.tools}>
          {tools.map((t) => (
            <li key={t.name} className={styles.tool} data-readonly={t.readOnlyHint}>
              <code className={styles.toolName}>{t.name}</code>
              <span className={styles.flag}>{t.readOnlyHint ? 'Chỉ đọc' : 'Cần bạn duyệt'}</span>
              <p className={styles.toolDesc}>{t.description}</p>
              <details>
                <summary>inputSchema</summary>
                <pre className={styles.schema}>{JSON.stringify(t.inputSchema, null, 2)}</pre>
              </details>
            </li>
          ))}
        </ul>
      </aside>

      <div className={styles.main}>
        <form className={styles.console} onSubmit={runTool} aria-labelledby="console-title">
          <h3 id="console-title" className={styles.subheading}>Gọi thử như agent</h3>
          {user === null && <p className={styles.note}>Đăng nhập Google để dùng tool draftCommunityAppeal.</p>}
          <div className={styles.row}>
            <label htmlFor="tool-select">Tool</label>
            <select id="tool-select" value={tool} onChange={(e) => setTool(e.target.value)}>
              {tools.map((t) => (
                <option key={t.name} value={t.name}>{t.name}</option>
              ))}
            </select>
            {reels.length > 0 && (
              <button type="button" className={styles.secondary} onClick={() => setArgsText(JSON.stringify(exampleArgs(tool, reels[0]), null, 2))}>
                Điền ví dụ
              </button>
            )}
          </div>
          <label htmlFor="tool-args">Tham số (JSON)</label>
          <textarea id="tool-args" rows={8} value={argsText} onChange={(e) => setArgsText(e.target.value)} spellCheck={false} />
          <button type="submit" className={styles.primary}>Chạy tool</button>
        </form>

        <section aria-labelledby="log-title">
          <h3 id="log-title" className={styles.subheading}>Nhật ký gọi tool</h3>
          {/* role="log" đặt trên div bọc ngoài: ARIA không cho role này trên <ol> (Lighthouse aria-allowed-role). */}
          <div role="log" aria-live="polite" aria-labelledby="log-title">
            <ol className={styles.log}>
              {log.length === 0 && <li className={styles.note}>Chưa gọi tool nào.</li>}
              {log.map((entry) => (
                <li key={entry.id} className={styles.entry} data-ok={entry.ok}>
                  <span className={styles.entryHead}>
                    <code>{entry.tool}</code> {entry.ok ? 'thành công' : 'bị từ chối'}
                  </span>
                  <pre>{entry.text}</pre>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-label="Nháp kháng nghị đang chờ duyệt">
          <h3 className={styles.subheading}>Nháp kháng nghị đang chờ duyệt</h3>
          {appeals.length === 0 ? (
            <p className={styles.note}>Chưa có nháp nào.</p>
          ) : (
            <ul className={styles.appeals}>
              {appeals.map((a) => (
                <li key={a._id} className={styles.appeal}>
                  {/* summary là dữ liệu không tin cậy: React hiển thị dạng text, không dùng dangerouslySetInnerHTML. */}
                  <p>{a.summary}</p>
                  <span className={styles.flag}>{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
