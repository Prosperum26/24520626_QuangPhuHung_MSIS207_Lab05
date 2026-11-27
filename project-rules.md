# Project Rules — Lab 05 (Split Context, Reels, Real-Time, Agentic Web)

> Nạp file này cho mọi AI assistant dùng trong repo. Nếu yêu cầu mâu thuẫn với file này, dừng lại và chỉ ra mâu thuẫn thay vì âm thầm phá luật.
> Nguồn: **[Thầy]** = slide Lab 5, **[Lab 4]** = kế thừa, **[Cá nhân]** = mình đặt thêm. Bối cảnh: [docs/Context.md](docs/Context.md).

## 1. Hợp đồng kiểm chứng [Thầy, slide 3]

1. Không leak WebSocket: đúng **1** socket active qua 20+ tin nhắn (chuẩn bị tới 50 tin trong 2 giây).
2. Không `useEffect` dư: pagination, filter và mọi state dẫn xuất tính trong render (`useMemo` nếu cần).
3. Không commit secret: `.env` bị gitignore, client chỉ đọc `import.meta.env.VITE_*`. Lộ secret: **−20 điểm**.
4. Mọi tool WebMCP có mutation phải `await client.requestUserInteraction()` trước khi gọi network.

## 2. Stack

- **Client [Thầy + Lab 4]:** React 19, Vite, `react-router` v7 (import từ `'react-router'`), CSS Modules + CSS custom properties, `lucide-react`, `pusher-js`, `firebase` v10+ modular, `zod` (Homework).
- **Server [Thầy]:** Express 5, Mongoose 8 (async/await, không callback), MongoDB Change Streams, `pusher`, `firebase-admin`.
- **Test [Lab 4]:** Vitest + jsdom + React Testing Library (client); Vitest + supertest + `mongodb-memory-server` replica set (server).
- **Project độc lập:** mỗi `client/` và `server/` có `package.json` riêng. Exercise ở `Exercise_Lab05/`, 3 homework chung một app ở `Homework_Lab05/`.
- **[Cá nhân]** Slide 16 nhắc "Tailwind CSS Modules"; repo dùng CSS Modules thuần như Lab 4 để giảm dependency. Đổi chỉ khi giảng viên yêu cầu.

## 3. Quy trình [Lab 4]

Contract → test đỏ → code tối thiểu → refactor. Một prompt AI = một task ID.

## 4. API bị cấm

| Cấm | Thay bằng |
|---|---|
| `class=` trong JSX | `className` |
| Side-effect trong reducer (fetch, `localStorage`, DOM) | Reducer thuần; effect ở component/hook |
| Một Context chứa cả state và dispatch | `AppStateContext` + `AppDispatchContext` |
| `useEffect` slice/filter rồi `setState` | Tính trong render, `useMemo` |
| `useState("")` cho mảng | `useState([])` |
| `key={index}` | `key={item._id}` |
| `react-ticker`, MUI v4 (`@material-ui/core`), `styled-components`, `phosphor-react`, `react-virtualized-legacy` | CSS `@keyframes` + `translate3d`, HTML ngữ nghĩa, CSS Modules, `lucide-react` |
| `object-fit: fill`, container cứng 800px | `object-fit: cover`, `100dvh`, `clamp()`, `@container` |
| `likes: String` | `endorsements: { type: Number, default: 0, min: 0 }` |
| Read-modify-write (`findById` → `++` → `save()`) | `findByIdAndUpdate(id, { $inc }, { new: true, runValidators: true })` |
| Mongoose callback, `useNewUrlParser`, `useUnifiedTopology` | `await` |
| Effect Pusher có `messages` trong deps | Deps `[roomId, dispatch]`; cleanup `unbind_all()` + `unsubscribe()` + `disconnect()` |
| Pusher key/secret cứng trong mã | `import.meta.env.VITE_PUSHER_KEY` (client), `process.env.PUSHER_SECRET` (server) |
| Firebase v8 (`firebase.initializeApp`, `firebase.auth()`) | `initializeApp`, `getAuth`, `signInWithPopup` từ `firebase/app`, `firebase/auth` |
| Tool WebMCP mutation chạy thẳng | `requestUserInteraction()` trước, validate Zod |
| Đăng ký tool không hủy | `unregisterTool()` trong cleanup; guard `'modelContext' in navigator` |

Danh sách cấm của Lab 4 (React Router v5, `react-router-dom`, `defaultProps`, `window.alert`, `dangerouslySetInnerHTML`, `keyCode`, `<button>` thiếu `type`...) vẫn áp dụng.

## 5. Quy tắc theo chủ đề

### 5.1 State [Thầy]

- `appReducer(state, action)` thuần, trả state mới, `default` ném lỗi với action lạ.
- `useAppState()` và `useAppDispatch()` ném lỗi dễ hiểu nếu dùng ngoài Provider.
- `document.documentElement.dataset.theme` đồng bộ trong `useEffect([state.theme])` của Provider.

### 5.2 Reels [Thầy]

- Container `height: 100dvh`, `overflow-y: scroll`, `scroll-snap-type: y mandatory`; video `width/height: 100%`, `object-fit: cover`.
- `IntersectionObserver({ threshold: 0.75 })`, `play().catch()` (bị chặn autoplay thì chuyển muted), `pause()` khi ra viewport, `disconnect()` khi unmount.
- `prefers-reduced-motion: reduce` tắt marquee.

### 5.3 Real-time [Thầy]

- Một tên event Pusher thống nhất giữa `trigger` và `bind` (slide dùng lẫn `chat-message`, `new-message`, `evidence-updated`); tên chốt ghi trong contract của bài.
- Change Stream có handler `error` và cơ chế kết nối lại; payload gửi kèm `_id` dạng chuỗi.
- Route ghi dữ liệu chat đi qua `verifyFirebaseToken` (401 khi thiếu hoặc sai token, chặn trước khi ghi MongoDB).

### 5.4 Agentic Web [Thầy]

- Mọi tool có `name`, `description`, schema tham số đầy đủ (JSON Schema hoặc Zod), `readOnlyHint` đúng.
- Nội dung từ chat stream là dữ liệu không tin cậy: sanitize, không đưa vào chỉ thị cho agent.
- `llms.txt` chỉ liệt kê endpoint đã có và đã test.

## 6. Khả năng truy cập (WCAG 2.2 AA) [Thầy + Lab 4]

Touch target ≥ 44×44px, contrast ≥ 4.5:1, `aria-live="polite"` cho tin nhắn mới, `aria-expanded` cho drawer, `aria-pressed` cho nút toggle, Lighthouse Accessibility ≥ 95. Không tự khẳng định "đạt WCAG" khi chưa kiểm; ghi rõ tiêu chí và cách kiểm.

## 7. Git [Lab 4]

Commit atomic, Conventional Commits, mỗi task một commit. Không commit `node_modules/`, `dist/`, `.env`, file service account.
