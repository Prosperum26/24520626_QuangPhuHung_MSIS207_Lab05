# CONTEXT – UIT S3T LAB 5: Pure Reducer Architecture, Short-Video Reels, Real-Time & Agentic Web

> Nguồn: `Lab_5_Web.pdf` (34 trang). Tác giả: **MSc. Tran Vinh Khiem** – Smart Software System Team (S3T), UIT – VNUHCM. Branch: `lab-05-release`.
> File này ghi chú đầy đủ nội dung từng slide để dùng làm context cho AI IDE / ôn tập / làm bài.

## 0. Quy ước đọc file

| Mục | Ghi chú |
|---|---|
| Số trang PDF vs số slide | Trang 1–21 ≈ slide 1–21. Từ trang 22 trở đi, số slide in trên slide = trang PDF + 1 (trang 22 = **Slide 23**, trang 33 = **Slide 34**). Slide 22 không có trong file PDF. |
| Lỗi OCR đã chuẩn hóa | `4444px` → **44×44px**; `4.51` → **4.5:1**; `.>` → `=>`; `*/` đầu dòng code → `//`; `.|` → `\|\|`; `..` → `?.`; `./Tag` → `</Tag>`. |
| Thuật ngữ legacy | "React 3 / 6 / 7 / 8 / 9 Doc" = các Google Docs cũ (2022) của Lab 5 bản cũ; "Slides 05–12 / 16–32" = slide legacy. |
| Ngày hiện tại trong tài liệu | Case study esports tham chiếu mốc **23/09/2026**. |

---

## 1. Tổng quan Lab 5

| Thuộc tính | Nội dung |
|---|---|
| Tên | Lab 5: Pure Reducer Architecture, Short-Video Reels, Real-Time & Agentic Web |
| Cầu nối | Lab 4 (React Router v7, Context Forms, Mongoose 8 REST) → Lab 5 (Exercises 0–3, Sprints 1–3, Homeworks 1–3) |
| Kiến trúc | React 19 Pure `useReducer` + Decoupled (Split) Context Providers |
| Real-time | MongoDB Change Streams + Atomic `$inc` counters + Pusher teardown |
| Agentic Web | W3C WebMCP `navigator.modelContext.registerTool()` |
| Thời lượng lab | 180 phút (5 block) + 3 bài về nhà |
| Chuỗi lab | Lab 2 (Core React) → Lab 3 (State & Routing) → Lab 4 (REST, FormContext, Mongoose) → **Lab 5 (Real-time, Agentic, Split Context)** |
| Triết lý | "Generate with AI. Verify with Engineering." |
| Case study xuyên suốt | `#JusticeForHimassTanVuu` – kho bằng chứng kỹ thuật cho 2 game thủ PUBG Việt Nam (Himass & TanVuu) sau lệnh cấm của KRAFTON; phòng chat thứ 2: "Hen Ho Nhung Khong Yeu" (Khiem & Huong Giang) |

---

## 2. Ghi chú chi tiết từng slide

### Slide 1 (trang 1) – Title Deck
- Lệnh giả lập terminal: `$ ./init_advanced_web_lab5.sh --env=production`.
- Tiêu đề: **LAB 5: PURE REDUCER ARCHITECTURE, SHORT-VIDEO REELS, REAL-TIME & AGENTIC WEB**.
- Phụ đề: Bridging Lab 4 (React Router v7, Context Forms & Mongoose 8 REST) → Lab 5 (Exercises 0–3, Sprints 1–3 & Homeworks 1–3).
- 3 checklist:
  - ✓ Architecture: React 19 Pure useReducer + Decoupled Context Providers
  - ✓ Real-Time: MongoDB Change Streams + Atomic `$inc` Counters + Pusher Teardown
  - ✓ Agentic Web: W3C WebMCP `navigator.modelContext.registerTool()` Support
- Footer: author MSc. Tran Vinh Khiem | S3T | UIT – VNUHCM | BRANCH: `lab-05-release`.

### Slide 2 (trang 2) – Architectural Evolution: Lab 4 → Lab 5
4 nâng cấp trực tiếp:

| # | Lab 4 | → Lab 5 | Mục đích |
|---|---|---|---|
| 1 | FormContext (monolithic) | Split Context + Pure `useReducer` | Không re-render input khi có dữ liệu live |
| 2 | Zero-Effect Validation | Derived Pagination | Xóa `useEffect` cắt mảng dư thừa (React 8 Doc) |
| 3 | Pull `fetch()` + POST | Push Change Streams + Atomic `$inc` | Cập nhật live không refresh + counter an toàn đồng thời |
| 4 | Human WCAG | Agentic Web WebMCP | Expose tool có cấu trúc cho AI agent trình duyệt, có human consent |

Code diff `src/App.jsx`:
```jsx
// Lab 4: Monolithic context & polling
const [form, setForm] = useState({});
useEffect(() => { fetchReels(); }, [page]);

// Lab 5: Pure reducer, split context & stream push
const [state, dispatch] = useReducer(appReducer, init);
const visibleClips = clips.slice(start, end);   // Derived
useRealtimeRoom(state.roomId, dispatch);        // Event push
```

### Slide 3 (trang 3) – Pedagogical Manifesto & Verification Contract
- Quote: *"HTML is the foundation. CSS enhances presentation. JavaScript enhances behavior. AI enhances the developer."*
- **Lab 5 Verification Contract (bắt buộc):**

| Rule | Nội dung |
|---|---|
| Zero WebSocket leaks | Đúng **1** socket active qua 20+ tin nhắn chat |
| Zero redundant useEffect | Tính pagination slice & derived UI state ngay trong render |
| Zero committed API secrets | `.env` kín, client dùng prefix `VITE_*` |
| Mandatory `client.requestUserInteraction()` | Mọi tool WebMCP có mutation phải có human consent |

### Slide 4 (trang 4) – Deprecation Audit: Legacy Lab 5 (2022) vs Modern Stack
Audit trên slide legacy + 5 Google Docs liên kết.

| ✕ Deprecated / Buggy | ✓ Modern Standard |
|---|---|
| **React 3 & 6 Docs:** typo `class=` trong JSX; logic click `dataset.theme` bị đảo ngược | **React 19:** Pure `useReducer`, Split Context, `useEffect([theme])` sync DOM sạch |
| **React 8 Doc:** `useState("")` khởi tạo cho mảng; `useEffect` slicing thứ cấp dư thừa | **Derived State:** tính `totalPages` & `visibleItems` inline, kèm `AbortController` teardown |
| **Slides 05–12:** `react-ticker` (dead), MUI v4 (EOL), `object-fit: fill`, `likes: String`, Mongoose callbacks | **Media & DB:** CSS scroll-snap, `object-fit: cover`, `IntersectionObserver`, CSS marquee, Mongoose 8 `$inc` |
| **Slides 16–32:** Pusher WebSocket leak do `[messages]`, lộ live client key, Firebase v8 (typo "freebase") | **Real-Time & AI:** `useEffect(..., [roomId])` + `disconnect()`, Firebase v10+ Modular SDK, WebMCP registration |

### Slide 5 (trang 5) – 3-Tier Pedagogical Roadmap

| Tier 1: CORE (chấm điểm) | Tier 2: AWARENESS | Tier 3: RETIRED / LATER |
|---|---|---|
| Pure `useReducer` + Split Context | CSS `@container` queries | Deprecated: MUI v4 & `react-ticker` |
| Zero-effect derived pagination | Viewport units `100dvh` & `clamp()` | Deprecated: Firebase v8 & `styled-components` |
| `IntersectionObserver` vertical reels | `prefers-reduced-motion` | Deprecated: Mongoose async callbacks |
| Mongoose 8 `$inc` & Change Streams | Agent metadata `/public/llms.txt` | Deferred: Redis Pub/Sub multi-node |
| Leak-free WebSockets & Firebase v10+ | AI governance qua `robots.txt` | Deferred: Server-side MCP implementations |
| WebMCP `registerTool` integration | | |

### Slide 6 (trang 6) – 180-Minute Roadmap & AI Workflow Governance

| Block | Nội dung | Tag |
|---|---|---|
| Block 1 | Lab 4→5 Bridge, Audit & **Exercise 0.1**: Pure useReducer & Split Context | Bridge & Audit |
| Block 2 | **Exercise 0.2**: Derived Pagination & Responsive → In-Class **Sprint 1** | Sprint 1 (35m) |
| Block 3 | **Exercise 1.1 & 1.2**: 60fps Reels & Mongoose 8 `$inc` → **Sprint 2** | Sprint 2 (45m) |
| Block 4 | **Exercise 2.1 & 2.2**: Leak-Free WebSocket, Change Streams & Firebase Auth | Real-Time Sync |
| Block 5 | **Exercise 3.1 & 3.2**: Agentic WebMCP → **Sprint 3** & Live Defense | Sprint 3 & Defense |

- **Take-home capstones (slides 19–21 & 30–32):** HW1 `#JusticeForHimassTanVuu` Telemetry Reels • HW2 Agentic WebMCP Copilot • HW3 Multi-Room Real-Time Chat & Deploy.
- **Governance files:** `project-rules.md` • `TASK_DECOMPOSITION.md` • `AI_FAILURE_AUDIT.md` • Atomic Git Commits.

### Slide 7 (trang 7) – Exercise 0.1: Pure useReducer & Split Context
- Bridging Lab 4 FormContext → refactor legacy React 3 (useState) & React 6 (useContext).
- **Lab 4 gap:** FormContext đơn khối làm re-render toàn sub-tree khi có live data.
- **Bug fixes:** thay `class=` bằng `className`; đảo lại logic toggle `dataset.theme`; bỏ side-effect trong reducer.
- **Mandate:** `appReducer(state, action)` thuần, tách `AppStateContext` và `AppDispatchContext`.
```jsx
// src/context/AppProvider.jsx
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, { theme: 'dark', activeTab: 'reels' });
  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
```

### Slide 8 (trang 8) – Exercise 0.2: Zero-Effect Pagination & Container Queries
- Áp luật Zero-useEffect của Lab 4 để sửa React 8 (Pagination) & React 7 (Responsive).
- **Zero-useEffect Law:** slice phân trang là derived state, không lưu mảng đã slice qua `useEffect` thứ cấp.
- **Fix React 8:** khởi tạo `useState([])` đúng, tính `totalPages`/`visibleItems` lúc render, `key={clip._id}`.
- **Fix React 7:** bỏ container cứng 800px → dùng `100dvh`, đơn vị `@container`, touch target 44×44px.
```jsx
// src/components/EvidenceGrid.jsx
export function EvidenceGrid({ clips, page, pageSize = 6 }) {
  const totalPages = Math.ceil(clips.length / pageSize) || 1;
  const startIdx = (page - 1) * pageSize;
  const visibleItems = clips.slice(startIdx, startIdx + pageSize);
  return (
    <div className="evidence-container">
      <div className="grid-layout">
        {visibleItems.map(clip => <EvidenceCard key={clip._id} clip={clip} />)}
      </div>
    </div>
  );
}
```

### Slide 9 (trang 9) – Sprint 1 (40–75 phút): Evidence Dashboard Shell
`sprint-1-requirements.md`

| Mục | Nội dung |
|---|---|
| Context & Storyline | Xây giao diện kho bằng chứng kỹ thuật cho game thủ PUBG Việt Nam Himass & TanVuu sau lệnh cấm của KRAFTON |
| Deliverable | Tích hợp `AppProvider.jsx` (Ex 0.1) + `EvidenceGrid.jsx` (Ex 0.2) vào UI shell responsive |
| Checkpoints | ≥ **2 atomic Git commits**; dùng React DevTools Profiler chứng minh `ThemeToggle` **không render** khi chuyển trang |

### Slide 10 (trang 10) – Exercise 1.1: 60fps Vertical Reels & IntersectionObserver
- Nâng cấp Lab 4 SwipeDeck → Slides 04–09 legacy (Short-Video Reels Frontend).
- **Viewport Layout:** container `100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`.
- **Auto-Play:** `IntersectionObserver({ threshold: 0.75 })` → `video.play().catch()`, pause khi ra khỏi viewport.
- **Zero-Dep UI:** thay `react-ticker` & MUI v4 bằng CSS `@keyframes` marquee + button ngữ nghĩa accessible.
```jsx
// src/components/ReelCard.jsx
useEffect(() => {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { videoRef.current?.play().catch(() => {}); }
    else { videoRef.current?.pause(); }
  }, { threshold: 0.75 });
  if (containerRef.current) observer.observe(containerRef.current);
  return () => observer.disconnect();
}, []);
```

### Slide 11 (trang 11) – Exercise 1.2: Express 5 & Mongoose 8 Atomic `$inc`
- Nâng cấp REST API Lab 4 + sửa Slides 11–12 legacy backend.
- **Eliminate crashes:** bỏ Mongoose async callbacks và connection flags cũ trong Express 5.
- **Schema:** `likes: String` → `endorsements: { type: Number, default: 0, min: 0 }`.
- **Concurrency guard:** `findByIdAndUpdate` với `{ $inc: { endorsements: 1 } }` để loại race condition.
```js
// routes/reels.js
router.patch('/api/v2/reels/:id/endorse', async (req, res, next) => {
  try {
    const updated = await Reel.findByIdAndUpdate(
      req.params.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Reel not found' });
    res.json(updated);
  } catch (err) { next(err); }
});
```

### Slide 12 (trang 12) – Sprint 2 (75–120 phút): Handcam POV 60fps Reels & Atomic Petition Counter
`sprint-2-requirements.md`

| Mục | Nội dung |
|---|---|
| Background | Lượng xem giải PGS giảm **66%** sau lệnh trừng phạt; cộng đồng yêu cầu xác minh handcam telemetry đầy đủ |
| Scope | Nối UI `ReelCard.jsx` với `PATCH /api/v2/reels/:id/endorse` dùng atomic counter |
| Verification | Xác nhận auto-pause dừng media nền khi scroll nhanh; stress test click đồng thời để chứng minh độ chính xác atomic |

### Slide 13 (trang 13) – Exercise 2.1: Kill WebSocket Leak (Slide 16) & Firebase v10+
- Nâng cấp Lab 4 Pull `fetch()` → sửa Slides 16–28 (Messaging Frontend).
- **Eliminate leak:** dependency của effect chỉ `[roomId]`, cleanup `pusher.disconnect()`.
- **Secret exposure:** bỏ credential hardcode; dùng `import.meta.env.VITE_PUSHER_KEY`.
- **Auth SDK:** thay Firebase v8 namespace bằng v10 Modular (`initializeApp`, `getAuth`, `signInWithPopup`).
```js
// src/hooks/useRealtimeRoom.js
export function useRealtimeRoom(roomId, onMessage) {
  useEffect(() => {
    const client = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER
    });
    const channel = client.subscribe(`room-${roomId}`);
    channel.bind('chat-message', onMessage);
    return () => {
      channel.unbind_all();
      client.unsubscribe(`room-${roomId}`);
      client.disconnect();
    };
  }, [roomId]); // Strict dependency: roomId only
}
```

### Slide 14 (trang 14) – Exercise 2.2: MongoDB Change Streams & Token-Verified API
- Nâng cấp server Slides 30–32 lên Express 5 + Mongoose 8 streaming.
- **Schema Normalization:** `roomId`, `senderUid`, `senderName`, `role`, `timestamps: true`.
- **Resilient Streaming:** watch `insert`, broadcast kèm `_id` đầy đủ (stable React key).
- **Security:** key runtime qua `process.env`; middleware server-side xác thực Firebase ID token.
```js
// server/changeStream.js
const messageStream = Message.watch([{ $match: { operationType: 'insert' } }]);
messageStream.on('change', async (change) => {
  const doc = change.fullDocument;
  await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
    _id: doc._id.toString(),
    text: doc.text,
    senderName: doc.senderName,
    createdAt: doc.createdAt
  });
});
```

### Slide 15 (trang 15) – Exercise 3.1: Expose React Tools via `navigator.modelContext`
- Lab 4 tối ưu HTML/ARIA cho người; Lab 5 expose **tool lập trình** cho AI agent (W3C WebMCP 2026).
- Dùng `navigator.modelContext.registerTool()` cho copilot trình duyệt đọc state client-side.
- **Read-only protocol:** đăng ký `searchEvidenceClips` với `readOnlyHint: true`; teardown bằng `unregisterTool()` khi unmount.
```js
// src/hooks/useEvidenceMcp.js
useEffect(() => {
  if (!('modelContext' in navigator)) return;
  navigator.modelContext.registerTool({
    name: 'searchEvidenceClips',
    description: 'Query FPS telemetry and handcam clips by player',
    parameters: { type: 'object', properties: { player: { type: 'string' } } },
    readOnlyHint: true,
    execute: async ({ player }) => queryClips(player)
  });
  return () => navigator.modelContext.unregisterTool('searchEvidenceClips');
}, []);
```

### Slide 16 (trang 16) – Exercise 3.2: Human-in-the-Loop Consent, llms.txt & React 9
- **HITL Safety:** tool đổi state phải `await client.requestUserInteraction()` trước khi gọi network.
- **Agent Discoverability:** `/public/llms.txt` mô tả API schema, rate limit, security policy cho agent.
- **React 9 Refactor:** thay `styled-components` & `phosphor-react` bằng Tailwind CSS Modules + `lucide-react`.
```js
// sendSupportMessage.js
execute: async ({ roomId, message }) => {
  const confirmed = await navigator.modelContext.requestUserInteraction({
    type: 'confirm',
    prompt: `Post public appeal to room ${roomId}: "${message}"?`
  });
  if (!confirmed) throw new Error('Action canceled by user');
  return await postMessageToApi(roomId, message);
}
```

### Slide 17 (trang 17) – Sprint 3 (120–155 phút): Real-Time Agentic Web Chat Workspace
`sprint-3-requirements.md`

| Mục | Nội dung |
|---|---|
| Integrated Deliverable | Kết hợp hook `useRealtimeRoom`, Firebase v10 Auth, Change Stream broadcasting, tool WebMCP `sendSupportMessage` |
| Protocol Verification | Chrome DevTools → Network → WS: đúng **1** WebSocket active qua **10** tin nhắn |
| Dual Accessibility | Tuân thủ WCAG 2.2 (`aria-live="polite"`) + test phê duyệt tương tác với tin nhắn do agent khởi tạo |

### Slide 18 (trang 18) – Live Defense Protocol & AI_FAILURE_AUDIT.md
Chiếm **15%** điểm lab (mỗi phần).

| Live Refactoring Defense (3 phút) | AI_FAILURE_AUDIT.md (15% điểm) |
|---|---|
| Biện minh kiến trúc Split Context + demo zero-effect pagination | **Hallucination Tracking:** ghi mọi snippet hỏng do Copilot/ChatGPT sinh ra |
| Network Inspection: chứng minh đúng 1 WebSocket bền vững qua **15** tin nhắn | **Engineering Analysis:** giải thích root cause (vd import v8 cũ, thiếu deps) |
| Live Fault Injection: chẩn đoán & vá bug do giảng viên cài trong reducer/stream trong **90 giây** | **Verified Manual Fix:** đưa code production chính xác đã sửa lỗi |

### Slide 19 (trang 19) – Homework 1: Telemetry Reels Platform (20% weight)
Tiêu đề: `#JusticeForHimassTanVuu` – 60fps Handcam POV Archive, Frame Recoil Telemetry HUD & Idempotent Atomic `$inc` Petition.

| Frontend & Telemetry Reels Spec | Backend Contract & Acceptance Criteria |
|---|---|
| **Vertical Reels Feed:** `100dvh` scroll-snap + IntersectionObserver 60fps + `video.play().catch()` có guard | **Mongoose 8 Data Model:** collection `AppealSignature`, compound unique index `{ reelId, voterHash }` |
| **Recoil Telemetry HUD:** CSS `@keyframes` marquee + overlay HUD (`fps`, `verticalRecoilDeg`, `syncOffsetMs`) | **Idempotent Atomic Endorse:** Express 5 idempotent `PATCH /api/v2/reels/:id/endorse` dùng `$inc` (HTTP **409** khi E11000) |
| **Zero-Effect Derived Filtering:** lọc theo tag người chơi (Himass / TanVuu) & giai đoạn giải, kèm `AbortController` | **Esports Case Verification:** dữ liệu case thật (timeline ban **23/09/2026** & metadata telemetry) |
| **Engineering Quality & A11y:** WCAG 2.2 AA (`<button>`, `aria-pressed`, key `_id` ổn định) | **Production Deliverables:** repo chạy được + Demo + Code Contract → Part 2, **Slide 30** |

### Slide 20 (trang 20) – Homework 2: Agentic WebMCP Evidence & Chat Copilot (20% weight)
Dual-interface web app phục vụ cả người dùng và AI agent trình duyệt (W3C WebMCP 2026).

| 3 typed WebMCP tools (Imperative API) | `readOnlyHint` | Mô tả |
|---|---|---|
| `queryEvidenceTelemetry` | true | Trả về độ ổn định fps, độ giật dọc vũ khí, số liệu desync |
| `compareBanTimeline` | true | So sánh timestamp log ban chính thức với bằng chứng handcam 60fps |
| `draftCommunityAppeal` | **false** | Tool mutation; bắt buộc validate JSON/Zod `inputSchema` trước khi execute |

- **Clean Lifecycle & Fallback Guard:** đăng ký trong `useEffect`, `unregisterTool()` khi unmount; guard bằng `'modelContext' in navigator`.

| Agentic Safety & Acceptance Criteria (20%) | Nội dung |
|---|---|
| Human-in-the-Loop Consent Gate | Mọi write action gọi `client.requestUserInteraction()` trước khi commit |
| Agent Discovery & Policy | Deploy `/public/llms.txt` + `robots.txt` chặt chẽ |
| Zero Silent Mutations & Injection Defense | Ranh giới chống prompt-injection, sanitize input từ chat stream không tin cậy |
| Deliverable | Live demo dual-interface + Code Contract 2 cột → Part 2, **Slide 31** |

### Slide 21 (trang 21) – Homework 3: Multi-Room Real-Time Chat & Production Deploy (20% weight)
Community Appeal Hub (`#JusticeForHimassTanVuu`) & 'Hen Ho Nhung Khong Yeu' (Khiem & Huong Giang).

| Multi-Room Real-Time & Auth Guard | Responsive WCAG 2.2 AA & Deploy Checklist |
|---|---|
| **Dual Rooms:** Community Appeal Hub (xác minh bằng chứng) & 'Hen Ho Nhung Khong Yeu' (tactical room) | **Adaptive Drawer:** `@container` query, chuyển layout ở **600px** (`aria-expanded`) |
| **Scoped Change Streams:** Change Streams theo phạm vi + hook Pusher không leak (đúng 1 WebSocket qua **20** tin nhắn) | **WCAG 2.2 AA:** touch target ≥ 44×44px, contrast bubble ≥ 4.5:1, Lighthouse Accessibility ≥ **95** |
| **Firebase v10 Guard:** Google OAuth modular + Express 5 `verifyFirebaseToken` Bearer guard (HTTP **401** nếu token sai) | **Live Verification:** deploy full-stack thật + `AI_FAILURE_AUDIT.md` đầy đủ (15% điểm) |
| **Zero Hardcoded Secrets:** có `.env.example`, `.env` bị gitignore (**-20 điểm** nếu lộ) | **Deliverables:** Deployed URL + Repo + Code Contract → Part 2, **Slide 32** |

### Slide 23 (trang 22) – Sprint 1 Code Contract: Split Context & Derived Pagination
```jsx
// src/context/AppProvider.jsx  (React 19 Split)
const AppStateContext = createContext(null);
const AppDispatchContext = createContext(null);
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  // dataset.theme sync: binds DOM without context re-mounts
  useEffect(() => { document.documentElement.dataset.theme = state.theme; }, [state.theme]);
  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
```
```jsx
// src/components/EvidenceGrid.jsx  (Zero-effect derived)
export function EvidenceGrid() {
  const { evidenceList, filterTag, currentPage, pageSize } = useAppState();
  const filtered = useMemo(
    () => evidenceList.filter(e => !filterTag || e.tag === filterTag),
    [evidenceList, filterTag]);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filtered, currentPage, pageSize]);
  return <div className="evidence-grid">{paginated.map(item => <EvidenceCard key={item._id} data={item} />)}</div>;
}
```

| Contract | Nội dung |
|---|---|
| `AppStateContext` | State read-only: `{ theme, activeRoom, evidenceList, filterTag, currentPage, pageSize }` |
| `AppDispatchContext` | Chỉ expose `dispatch` → consumer dispatch không re-render khi data đổi |
| `dataset.theme` sync | Bind attribute theme ở `useEffect`, không re-mount context |
| Pure Derived Pagination | filter + slice in-memory bằng `useMemo`, không có render cascade trung gian |
| Anti-pattern bị loại | `useEffect` thứ cấp sync pagination vào `useState` cục bộ |
| Stable Key Invariant | Key = `item._id`, tuyệt đối không dùng array index |

Tag: SPLIT CONTEXT • PURE USEREDUCER • DERIVED STATE.

### Slide 24 (trang 23) – Sprint 2 Code Contract Part A: 60FPS Handcam Reels
```jsx
// src/components/ReelCard.jsx
useEffect(() => {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      // Trap unmuted browser autoplay block rejection
      videoRef.current?.play().catch(err => { console.debug('Autoplay blocked', err); setMuted(true); });
    } else {
      // Free hardware decoder when out of viewport
      videoRef.current?.pause();
    }
  }, { threshold: 0.75 });
  if (containerRef.current) observer.observe(containerRef.current);
  return () => observer.disconnect();   // explicit teardown
}, []);

<button aria-pressed={isPlaying} aria-label="Toggle reel playback">
```
```css
/* src/styles/Reels.css */
@keyframes marquee {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(-50%, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .ticker-track { animation: none; transform: none; }
}
```

| Spec (Reels.css) | Nội dung |
|---|---|
| Container Viewport | `height: 100dvh`, `scroll-snap-type: y mandatory`, `overflow-y: scroll` (momentum native) |
| Zero CLS (CLS = 0) | Video `object-fit: cover`, `width: 100%`, `height: 100%` |
| GPU-Accelerated Ticker | Keyframe dùng `translate3d()` → rasterize 60FPS trên compositor layer |
| WCAG 2.2 AA Motion | `prefers-reduced-motion: reduce` tắt animation, layout tĩnh |

### Slide 25 (trang 24) – Sprint 2 Code Contract Part B: Atomic `$inc` Backend
```js
// models/EvidenceReel.js
import mongoose from 'mongoose';
const evidenceReelSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  videoUrl: { type: String, required: true },
  fps: { type: Number, required: true, default: 60 },
  verticalRecoilDeg: { type: Number, required: true },
  endorsements: { type: Number, default: 0, min: 0 }
}, { timestamps: true });
export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
```
```js
// routes/reels.js (Express 5, không cần try/catch)
router.patch('/api/v2/reels/:id/endorse', async (req, res) => {
  const updated = await EvidenceReel.findByIdAndUpdate(
    req.params.id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ error: 'Reel not found' });
  res.status(200).json(updated);
});
```

| Contract | Nội dung |
|---|---|
| Strict Numeric Typing | `endorsements` Number default 0 min 0; `fps` & `verticalRecoilDeg` Number required |
| Audit Trail | `{ timestamps: true }` |
| Compound Index | `schema.index({ createdAt: -1, endorsements: -1 })` |
| Native Promise Handling | Express 5 tự bắt rejection → bỏ try/catch + `next(err)` thủ công |
| Atomic `$inc` | Chỉ dùng `findByIdAndUpdate(id, { $inc: ... }, { new: true, runValidators: true })` |
| Race Prevention | **Cấm** read-modify-write (`findById` → `doc.endorsements++` → `save()`) vì gây lost update |

### Slide 26 (trang 25) – Sprint 3 Code Contract Part A: Realtime Hook & Firebase v10
Sửa leak WebSocket của Slide 16 (`[messages]`) và Firebase v8 namespaced SDK của Slide 27.
```js
// src/hooks/useRealtimeRoom.js  [CLEANUP CONTRACT]
export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, { cluster: import.meta.env.VITE_PUSHER_CLUSTER });
    const channel = pusher.subscribe(`room-${roomId}`);
    channel.bind('new-message', (data) => dispatch({ type: 'APPEND_MESSAGE', payload: data }));
    return () => {                      // Mandatory teardown
      channel.unbind_all();
      pusher.unsubscribe(`room-${roomId}`);
      pusher.disconnect();
    };
  }, [roomId, dispatch]);               // NO [messages] state array
}
```
```js
// lib/firebase.js (Firebase v10+ modular)
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
const app = initializeApp({ apiKey, authDomain, projectId, appId });
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
```

| Nguyên tắc | Nội dung |
|---|---|
| Zero reconnect cycles | `[roomId, dispatch]` giữ socket mở |
| Anti-pattern | Đặt state `[messages]` vào dependency → teardown/reconnect mỗi tin nhắn |
| Channel isolation | Dependency chỉ `[roomId, dispatch]`; handler dispatch action `APPEND_MESSAGE` |
| Mandatory cleanup | `channel.unbind_all()`, `pusher.unsubscribe()`, `pusher.disconnect()` |
| Loại bỏ v8 | Bỏ `firebase.initializeApp` & `firebase.auth()` → dùng import functional tree-shakable |
| Env isolation | Chỉ `VITE_PUSHER_KEY` & `VITE_PUSHER_CLUSTER` |

### Slide 27 (trang 26) – Sprint 3 Code Contract Part B: Change Streams & WebMCP
```js
// server.js — MongoDB Change Stream → Pusher
const changeStream = evidenceCollection.watch([], { fullDocument: 'updateLookup' });
changeStream.on('change', async (change) => {
  const { operationType, fullDocument, documentKey } = change;
  if (['insert', 'update'].includes(operationType)) {
    await pusher.trigger(`room-${fullDocument.roomId}`, 'evidence-updated',
      { operationType, document: fullDocument });
  }
});
changeStream.on('error', (err) => { reconnectChangeStream(err); });  // resilient recovery
```
```js
// useWebMcpChatTools.js
export function useWebMcpChatTools() {
  useEffect(() => {
    navigator.modelContext.registerTool({
      name: 'sendSupportMessage',
      description: 'Post verified telemetry appeal message',
      parameters: { roomId: 'string', messageContent: 'string', authorTag: 'string' },
      execute: async (params, client) => {
        await client.requestUserInteraction({ reason: 'Confirm posting message to public room' });
        return api.post('/chat', params);
      }
    });
    return () => navigator.modelContext.unregisterTool('sendSupportMessage');
  }, []);
}
```
- Pipeline: MongoDB mutation ➔ `watch()` ➔ `Pusher.trigger('room-telemetry', 'evidence-updated', data)`; real-time fanout thay cho polling.
- **Consent gate:** `requestUserInteraction()` chặn dispatch tự động nguy hiểm; `unregisterTool` đảm bảo không có "ghost tool".

### Slide 28 (trang 27) – Live Defense Challenge Bank (4 prompt, mỗi bài 3 phút)

| Challenge | Tên | Yêu cầu | Success criteria |
|---|---|---|---|
| **A** | Split Context Isolation | Tách action chỉ-dispatch vào `AppDispatchContext`; dùng React DevTools Profiler chứng minh click không render lại các card read-only anh em | `AppDispatchContext` tách đúng; zero re-render ở sibling |
| **B** | Zero-Effect Filter & Pagination | Refactor component có 2 `useEffect` (filter + slice) thành 1 phép tính derived bằng `useMemo`; sửa key theo index | Không còn `useEffect` thứ cấp; key `item._id`; không có key warning |
| **C** | WebSocket Stress Verification | Tìm state loop leak trong `useRealtimeRoom.js`; sửa dependency, unbind đầy đủ; kiểm tra ổn định khi **50 tin nhắn trong 2 giây** | Dependency `[roomId, dispatch]`; `unbind_all()` có trong teardown |
| **D** | WebMCP Consent Guard | Thêm tool nguy hiểm `mutateReelTelemetry` vào `navigator.modelContext`; chèn consent gate `client.requestUserInteraction`; `unregisterTool` khi unmount | Agent bị dừng chờ modal xác nhận; hủy đăng ký sạch khi unmount |

### Slide 29 (trang 28) – Top 5 AI Hallucinations (log vào `AI_FAILURE_AUDIT.md`)
Audit protocol: mỗi lần gặp phải log: **root cause, failure prompt, corrected diff**.

| # | Hallucination | Biểu hiện | Chuẩn S3T được duyệt |
|---|---|---|---|
| 01 | Reactive Loop WebSocket | LLM đặt `messages` trong `useEffect([..., messages])` → hủy & reconnect mỗi tin nhắn | `useEffect(..., [roomId, dispatch])` + teardown `channel.unbind_all()` |
| 02 | Deprecated Firebase v8 namespaces | Sinh `firebase.initializeApp()`, `firebase.auth().currentUser` | Modular `initializeApp()` + `getAuth(app)` (v10 tree-shakable) |
| 03 | Obsolete Mongoose callbacks | `Reel.findById(id, (err, res) => ...)`, option `useNewUrlParser`/`useUnifiedTopology` làm crash Mongoose 8 | `await Reel.findById(id)` + xử lý lỗi async native |
| 04 | Dead UI dependencies | Cài `react-ticker`, `react-virtualized-legacy`, Material-UI v4 (`@material-ui/core`) | CSS/HTML5 hiện đại (`@keyframes` marquee + tăng tốc phần cứng) |
| 05 | Unguarded autonomous agent execution | Handler `navigator.modelContext` thực thi mutation DB trực tiếp, không gọi `requestUserInteraction()` | `await client.requestUserInteraction({ reason })` làm security consent gate |

### Slide 30 (trang 29) – Homework 1 Code Contract: Telemetry HUD & Idempotent `$inc`
```jsx
// src/components/RecoilTelemetryHud.jsx
export function RecoilTelemetryHud({ telemetry, zone }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
  const regionalVariance = useMemo(() => calcZoneDelta(verticalRecoilDeg, zone), [verticalRecoilDeg, zone]);
  const badgeState = fps >= 59.4 ? 'NOMINAL' : fps >= 55 ? 'MARGINAL' : 'DESYNC';
  return <div className="hud-overlay-canvas">...</div>;
}
```

| Badge | Ngưỡng fps | Ý nghĩa |
|---|---|---|
| NOMINAL | 59.4 – 60.0 (60fps ±1%) | Đã xác minh |
| MARGINAL | 55 – 59 | Vùng chịu jitter khung hình |
| DESYNC | < 55 | Ngưỡng làm mất hiệu lực đồng bộ audio-video |

Ví dụ HUD: `fps: 60.0 | verticalRecoilDeg: 14.2° | syncOffset: 0ms`.

```js
// models/AppealSignature.js — compound unique index
schema.index({ reelId: 1, voterHash: 1 }, { unique: true });
voterHash = sha256(req.ip + req.user.uid);   // SHA-256 fingerprint
```
`POST /api/v2/reels/:id/signatures` – vòng đời:
1. **Insert Attempt:** lưu `AppealSignature { reelId, voterHash }`.
2. **Atomic Counter `$inc`:** nếu không E11000 → `EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } })`.
3. **Conflict Guard:** bắt `MongoServerError` code 11000 → trả **HTTP 409 Conflict**, không tăng counter.
- Invariant: idempotent — chỉ đúng một lần endorse dù có race mạng đồng thời.

### Slide 31 (trang 30) – Homework 2 Code Contract: WebMCP Toolkit & llms.txt
```js
// src/agent/webmcpRegistry.js
import { client } from '@webmcp/runtime';

navigator.modelContext.registerTool({
  name: 'queryEvidenceTelemetry',
  description: 'Inspects fps, recoil angle & desync',
  readOnlyHint: true,                       // Autonomous read execution
  execute: async ({ reelId }) => fetchTelemetry(reelId)
});
navigator.modelContext.registerTool({
  name: 'compareBanTimeline',
  description: 'Compares anti-cheat ban records vs handcam',
  readOnlyHint: true,                       // Rate-limited to 100 req/min
  execute: async ({ reelId }) => queryBanLog(reelId)
});
navigator.modelContext.registerTool({
  name: 'draftCommunityAppeal',
  readOnlyHint: false,                      // Mutation tool
  execute: async ({ reelId, verifiedData }) => {
    await client.requestUserInteraction({ reason: 'Generate & stage community appeal' });
    return stageAppealPayload(reelId, verifiedData);
  }
});
```
```text
# public/llms.txt  (MACHINE DIRECTORY)
# Project: UIT-S3T Evidence Telemetry System
# Purpose: High-frequency handcam review & archive
# Verified Endpoints:
GET /api/v2/reels                 Fetch paginated reels collection with verified telemetry
GET /api/v2/reels/:id/telemetry   Sub-second recoil tracking data (angle, desync, frame delta)
# Safety Policies:
• Mutation Restriction: All mutation tools require explicit client user consent prior to staging.
• Read Autonomous: Read-only tools execute autonomously within rate limits (100 req/min).
```

### Slide 32 (trang 31) – Homework 3 Code Contract: Multi-Room Chat & Token Guard
```js
// middleware/verifyFirebaseToken.js  (Express 5 guard)
import admin from 'firebase-admin';
export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = authHeader.split('Bearer ')[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized' });   // block before MongoDB persistence
  }
}
```
```css
/* src/styles/ChatWorkspace.css */
.chat-workspace-container { container-type: inline-size; container-name: chatWorkspace; }
@container chatWorkspace (max-width: 600px) {
  .chat-drawer { display: none; }
  .chat-drawer[aria-expanded="true"] { display: block; }
}
.drawer-toggle, .chat-send-btn { min-height: 44px; min-width: 44px; }
.chat-bubble { background: #161F30; color: #F8FAFC; }   /* contrast >= 4.5:1 */
```

| Workspace Routing Invariants | Nội dung |
|---|---|
| Room A – Community Appeal Hub | Xác minh `#JusticeForHimassTanVuu` |
| Room B – Hen Ho Nhung Khong Yeu | Tranh luận tactical Khiem & Huong Giang |
| Zero-Leak Boundary | 401 Unauthorized chặn ghi MongoDB khi chưa xác thực |

| Responsive Accessibility Contract | Nội dung |
|---|---|
| `@container` query | Chuyển grid nhiều cột → drawer xếp chồng ở 600px |
| A11y Drawer State | Điều khiển bằng `aria-expanded` của button |
| WCAG 2.2 AA | Target tối thiểu 44×44px; contrast bubble 4.5:1 |

### Slide 33 (trang 32) – Evaluation Rubric & Quality Gates (100 điểm)
`eval_rubric_lab5.spec.json`

| # | Hạng mục | Điểm | Tiêu chí chính |
|---|---|---|---|
| 1 | State & Derived Rendering Architecture | **25** | Pure `useReducer` + Split Context (State vs Dispatch); zero `useEffect` dư thừa; derive view state lúc render; `AbortController` khi unmount async; key `_id` ổn định |
| 2 | Reels Experience & Mongoose 8 Backend | **25** | `scroll-snap-type: y mandatory`, `object-fit: cover`, IntersectionObserver auto-play với `video.play().catch()`; Express 5 async error pipeline; `$inc` atomic |
| 3 | Real-Time Concurrency, Security & Auth Guard | **20** | Đúng 1 WebSocket qua 20 message cycles; teardown `pusher.disconnect()`; Change Streams error recovery; Firebase v10 modular token validation |
| 4 | Agentic Web, Accessibility & AI Failure Audit | **30** | WebMCP `registerTool` có Consent Gate (`requestUserInteraction` khi mutation) + `llms.txt`; WCAG 2.2 AA ≥ 95 (44×44px, 4.5:1) + `AI_FAILURE_AUDIT.md` (15%) |

**Critical Guardrail:** **−20 điểm** nếu commit API secret/private key lên Git. Trừ điểm tự động với Mongoose callback crash chưa xử lý hoặc WebSocket memory leak chưa dọn.

### Slide 34 (trang 33) – Continuity Matrix Lab 2 → Lab 5 & Repo Tree

| Lab | Chủ đề | Quan hệ |
|---|---|---|
| Lab 2 | Core React & Component Architecture (lifecycle, layout styling) | → evolves state patterns |
| Lab 3 | Advanced State Management & Routing (local → global state) | → evolves into API & persistence layer |
| Lab 4 | REST APIs, FormContext & Mongoose Integration (form, CRUD) | → synthesizes into full-stack real-time engine |
| Lab 5 | Realtime Streams, Agentic Web & Split Context (Split Context, Change Streams, Pusher, Mongoose 8 `$inc`, WebMCP) | Culmination |

```text
uits3t-lab5-realtime-agentic/
├── .env.example            # Documented runtime environment keys
├── project-rules.md        # S3T engineering guidelines & strict lint rules
├── TASK_DECOMPOSITION.md   # Sprint tracking and acceptance criteria
├── AI_FAILURE_AUDIT.md     # Documented LLM hallucinations & diffs
├── public/
│   └── llms.txt            # Agent endpoint directory & policies
├── src/
│   ├── context/AppProvider.jsx   # Split State & Dispatch contexts
│   ├── hooks/                    # useRealtimeRoom, useWebMcpChatTools
│   ├── components/               # EvidenceGrid, ReelCard, RecoilTelemetryHud
│   └── lib/firebase.js           # Firebase v10+ modular initialization
└── server/
    ├── models/             # EvidenceReel, AppealSignature (Mongoose 8)
    ├── routes/reels.js     # Express 5 atomic endpoints
    └── middleware/         # verifyFirebaseToken.js
```

### Slide 35 (trang 34) – Executive Directive & Verification
- Terminal `execute final_directive.sh` – 5 check đều `[VERIFIED]`: Split Context Architecture • Atomic Concurrency & Change Streams • Zero Memory Leak WebSocket Teardown • Human-in-the-Loop Agentic Guardrails • AI Failure Audit Log. Kết: `[SUCCESS] Systems operational. Ready for production deployment.`
- Core Operational Philosophy: **"Generate with AI. Verify with Engineering."**
- Metadata: University of Information Technology – UIT, VNUHCM • Faculty of Software Engineering | Smart Software System Team (S3T).
- Course Instructor: **MSc. Tran Vinh Khiem**. Tag: Real-Time Web • Agentic WebMCP • Production Arch.

---

## 3. Bảng tổng hợp nhanh

### 3.1 Ánh xạ Exercise → Sprint → Homework

| Exercise | Chủ đề | Sprint | Homework liên quan | Code contract |
|---|---|---|---|---|
| 0.1 | Pure useReducer & Split Context | Sprint 1 | – | Slide 23 |
| 0.2 | Zero-effect pagination & Container Queries | Sprint 1 | HW1 (derived filtering) | Slide 23 |
| 1.1 | 60fps Reels & IntersectionObserver | Sprint 2 | HW1 | Slide 24 |
| 1.2 | Express 5 & Mongoose 8 `$inc` | Sprint 2 | HW1 | Slide 25 |
| 2.1 | Leak-free WebSocket & Firebase v10 | Sprint 3 | HW3 | Slide 26 |
| 2.2 | Change Streams & token-verified API | Sprint 3 | HW3 | Slide 27, 32 |
| 3.1 | WebMCP `registerTool` (read-only) | Sprint 3 | HW2 | Slide 27, 31 |
| 3.2 | HITL consent, `llms.txt`, React 9 refactor | Sprint 3 | HW2 | Slide 27, 31 |

### 3.2 Trọng số điểm

| Thành phần | Trọng số |
|---|---|
| Homework 1 / 2 / 3 | 20% mỗi bài |
| Live Defense (3 phút) | 15% điểm lab |
| `AI_FAILURE_AUDIT.md` | 15% điểm lab |
| Rubric tổng (slide 33) | 100 điểm; −20 nếu lộ secret |

### 3.3 Checklist "không được vi phạm"

| ✅ | Mục |
|---|---|
| ☐ | Split Context (State vs Dispatch), reducer thuần, không side-effect |
| ☐ | Không `useEffect` dư; pagination/filter derive lúc render (`useMemo`); key `_id` |
| ☐ | `IntersectionObserver` có `disconnect()`; `video.play().catch()`; `prefers-reduced-motion` |
| ☐ | `$inc` atomic, không read-modify-write; schema `Number` min 0; Express 5 async |
| ☐ | Pusher effect deps `[roomId, dispatch]`; `unbind_all` + `unsubscribe` + `disconnect`; đúng 1 WS |
| ☐ | Firebase v10 modular; `verifyFirebaseToken` trả 401 |
| ☐ | Secrets chỉ trong `.env` (gitignored) + `.env.example`; client dùng `VITE_*` |
| ☐ | WebMCP: guard `'modelContext' in navigator`; `unregisterTool` khi unmount; mutation có `requestUserInteraction` |
| ☐ | `/public/llms.txt` + `robots.txt`; chống prompt injection |
| ☐ | WCAG 2.2 AA: 44×44px, contrast 4.5:1, Lighthouse ≥ 95, `aria-live="polite"`, `aria-expanded`, `aria-pressed` |
| ☐ | `AI_FAILURE_AUDIT.md`, `project-rules.md`, `TASK_DECOMPOSITION.md`; atomic Git commits |

### 3.4 Stack công nghệ

| Tầng | Công nghệ |
|---|---|
| Frontend | React 19, Vite (`import.meta.env.VITE_*`), React Router v7, Tailwind CSS Modules, `lucide-react` |
| State | `useReducer` + Split Context, `useMemo` |
| Backend | Express 5, Mongoose 8, MongoDB Change Streams |
| Real-time | Pusher (`pusher-js` client, `pusher` server) |
| Auth | Firebase v10 modular (client) + `firebase-admin` (server) |
| Agentic | W3C WebMCP `navigator.modelContext`, `llms.txt`, `robots.txt`, Zod |
| CSS hiện đại | `100dvh`, `clamp()`, `@container`, scroll-snap, `translate3d`, `prefers-reduced-motion` |
| Bỏ | MUI v4, `react-ticker`, `styled-components`, `phosphor-react`, Firebase v8, Mongoose callbacks |

---

## 4. Điểm không nhất quán giữa các slide (cần lưu ý khi code/bảo vệ)

| # | Vấn đề | Chi tiết | Gợi ý xử lý |
|---|---|---|---|
| 1 | Dependency array của hook realtime | Ex 2.1 (slide 13) dùng `[roomId]` + tham số `onMessage`; Slide 26 & Slide 29 dùng `[roomId, dispatch]` và tự gọi `useAppDispatch()` | Dùng bản `[roomId, dispatch]` (là chuẩn Defense Challenge C) |
| 2 | Tên event Pusher | Ex 2.1/2.2 dùng `'chat-message'`; Slide 26 dùng `'new-message'`; Slide 27 dùng `'evidence-updated'` | Thống nhất 1 tên event giữa server (`trigger`) và client (`bind`) |
| 3 | Số tin nhắn kiểm tra WS | Slide 3 & HW3: 20+; Sprint 3: 10; Live Defense: 15; Challenge C: 50 tin/2 giây | Chuẩn bị đạt được mức cao nhất (50 tin/2s) |
| 4 | Cách gọi consent | Slide 16 dùng `navigator.modelContext.requestUserInteraction(...)`; Slide 27/31 dùng `client.requestUserInteraction(...)` (tham số `client` hoặc `@webmcp/runtime`) | Theo rubric: `client.requestUserInteraction()` |
| 5 | Endorse endpoint | HW1 spec: `PATCH /endorse` idempotent trả 409; Slide 30 mô tả `POST /api/v2/reels/:id/signatures` insert signature trước rồi `$inc` | Cài cả hai: signature (unique index) → `$inc`, hoặc làm PATCH gọi logic signature |
| 6 | Express 5 error handling | Ex 1.2 dùng `try/catch + next(err)`; Slide 25 bỏ try/catch (Express 5 tự bắt) | Cả hai hợp lệ; Slide 25 là bản chuẩn "Express 5 async" |
| 7 | Thời lượng sprint | Roadmap: Sprint 1 = 35m, Sprint 2 = 45m; slide: Sprint 1 = 40–75m, Sprint 2 = 75–120m, Sprint 3 = 120–155m | Dùng mốc phút trên từng slide sprint |
| 8 | Tham số tool | Ex 3.1 dùng JSON Schema (`type: 'object'`); Slide 27 dùng `parameters: { roomId: 'string', ... }`; HW2 yêu cầu Zod `inputSchema` cho tool mutation | Dùng JSON Schema/Zod đầy đủ cho tool mutation |
| 9 | Footer "BLOCK" | Footer Sprint 2 ghi "BLOCK 2", Sprint 3 ghi "BLOCK 3" nhưng roadmap xếp Sprint 2 ở Block 3, Sprint 3 ở Block 5 | Chỉ là nhãn, bỏ qua |
| 10 | Đánh số slide | Không có Slide 22 trong PDF | Xem mục 0 |

---

## 5. Prompt gợi ý cho AI IDE (dùng file này làm context)

```text
Bạn đang hỗ trợ tôi làm UIT S3T Lab 5 (React 19, Express 5, Mongoose 8, Pusher, Firebase v10, WebMCP).
Hãy tuân thủ context.md: Split Context + pure reducer, zero useEffect dư, $inc atomic,
useRealtimeRoom deps [roomId, dispatch] với cleanup đầy đủ, mọi tool WebMCP mutation phải gọi
client.requestUserInteraction(), secrets chỉ trong .env (VITE_*), WCAG 2.2 AA (44x44px, 4.5:1).
Tránh 5 hallucination ở Slide 29 và ghi lại mọi lỗi AI vào AI_FAILURE_AUDIT.md.
```
