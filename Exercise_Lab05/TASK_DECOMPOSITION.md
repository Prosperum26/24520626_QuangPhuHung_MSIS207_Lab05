# WBS — Exercise Lab 05

> Khung task, sẽ chi tiết hóa trước khi làm từng exercise. Task ID theo exercise (`E0`–`E3`); cột sprint cho biết task thuộc sprint nào trên lớp. Bản đồ folder: [README.md](README.md).

## Exercise 0 (Sprint 1) → `client/src/ex0-split-context/`

Nguồn: slide 7, 8, 9, 23 trong [docs/Context.md](../docs/Context.md). Chỉ client, chưa cần server.

### Contract

**State** (slide 23, bỏ `activeRoom` vì Ex 2 mới dùng):

```js
{ theme: 'dark', evidenceList: evidence /* import từ evidence.json */, filterTag: null, currentPage: 1, pageSize: 6 }
```

**Action:**

| `type` | `payload` | Kết quả |
|---|---|---|
| `TOGGLE_THEME` | không có | `'dark'` ↔ `'light'` (sửa bug đảo logic của React 3/6 Doc) |
| `SET_FILTER` | `'Himass'`, `'TanVuu'` hoặc `null` | đổi `filterTag`, `currentPage` về 1 |
| `SET_PAGE` | số trang | đổi `currentPage` |
| khác | | `throw new Error('Unknown action: ...')` |

**Clip** trong `evidence.json` (khoảng 20 mục, chia cho 2 người chơi): `{ _id, title, tag, fps, verticalRecoilDeg }`, `tag` là `'Himass'` hoặc `'TanVuu'`.

**ThemeToggle** (đã chốt phương án A): chỉ gọi `useAppDispatch()`, không đọc state. Nhãn gồm 2 `<span>`, CSS dựa vào `html[data-theme]` để `display: none` span không đúng, nên tên đọc lên luôn khớp theme.

### Task

| ID | Việc | File | Xong khi |
|---|---|---|---|
| [x] E0-01 | `appReducer` thuần theo bảng action, không side-effect | `appReducer.js`, `appReducer.test.js` | Test 3 action, action lạ ném lỗi, state cũ không bị sửa |
| [x] E0-02 | `AppProvider` với 2 context, `useAppState()` và `useAppDispatch()` ném lỗi khi dùng ngoài Provider, `useEffect([state.theme])` gán `document.documentElement.dataset.theme` | `AppProvider.jsx`, `AppProvider.test.jsx` | Test: hook ngoài Provider ném lỗi; toggle thì `data-theme` đổi |
| [x] E0-03 | Dữ liệu mẫu | `evidence.json` | 20 clip, `_id` duy nhất |
| [x] E0-04 | `ThemeToggle` chỉ dùng dispatch, nhãn đổi bằng CSS | `ThemeToggle.jsx`, `ThemeToggle.module.css`, `ThemeToggle.test.jsx` | Test: click thì theme đổi; render được khi chỉ có `AppDispatchContext` (đọc state là ném lỗi). Không dùng `<Profiler onRender>` vì nó không được gọi khi update đến từ context |
| [x] E0-05 | `EvidenceGrid`: `filtered` và `paginated` bằng `useMemo` trong render, `totalPages = Math.ceil(n / pageSize) \|\| 1`, nút trang trước/sau gọi `SET_PAGE`; `EvidenceCard` hiển thị 1 clip, `key={clip._id}` | `EvidenceGrid.jsx`, `EvidenceCard.jsx`, `EvidenceGrid.test.jsx` | Test: trang 1 có 6 card, sang trang 2 đúng card, lọc theo tag đúng; không có `useEffect` |
| [x] E0-06 | `FilterBar`: 3 nút (Tất cả, Himass, TanVuu) gọi `SET_FILTER`, `aria-pressed` theo `filterTag` | `FilterBar.jsx`, `FilterBar.module.css` (test nằm trong `EvidenceGrid.test.jsx`) | Test: click Himass chỉ còn card Himass, về trang 1 |
| [x] E0-07 | Trang `/ex0` ghép header + `ThemeToggle` + `FilterBar` + `EvidenceGrid`; `AppProvider` bọc toàn app trong `App.jsx` (Ex 2 dùng lại) | `Ex0Page.jsx`, `Ex0Page.module.css`, `../App.jsx` | Chạy `npm run dev`, mở `/ex0` thấy dashboard |
| [x] E0-08 | CSS responsive (slide 8): bỏ container cứng 800px, `min-height: 100dvh`, grid đổi số cột bằng `@container`, nút ≥ 44×44px | `EvidenceGrid.module.css`, `Ex0Page.module.css` | Kéo hẹp cửa sổ thấy số cột đổi; nút đủ 44px trong DevTools |
| [ ] E0-09 | Bằng chứng Sprint 1: `ThemeToggle` không render khi chuyển trang, lọc, đổi theme | `evidence/ex0-render-log.json` (đã có, đo bằng hook của React DevTools trên Edge, có kiểm ngược), `evidence/ex0-0*.png` (đã có), `evidence/ex0-profiler-themetoggle.png` (người dùng tự chụp ở panel Profiler) | Còn thiếu ảnh panel Profiler |

### Bug legacy phải sửa (slide 4, 7, 8)

`class=` → `className`; logic toggle `dataset.theme` bị đảo; side-effect trong reducer; `useState("")` cho mảng → `useState([])`; `useEffect` slice thứ cấp → `useMemo`; key bằng index → `_id`; container cứng 800px.

### Commit (≥ 2, slide 9)

1. `feat(ex0): pure app reducer and split context provider`: E0-01, E0-02
2. `feat(ex0): sample evidence data`: E0-03
3. `feat(ex0): theme toggle using dispatch only`: E0-04
4. `feat(ex0): derived evidence grid with filter and pagination`: E0-05, E0-06
5. `feat(ex0): evidence dashboard page with container queries`: E0-07, E0-08
6. `docs(ex0): screenshots, render log and ai audit entry`: E0-09 (phần tự động)
7. `docs(ex0): profiler screenshot`: E0-09 (ảnh tự chụp)

### Kiểm chứng

`npm test`, `npm run lint`, `npm run build` trong `client/`; `grep -c useEffect client/src/ex0-split-context/EvidenceGrid.jsx` ra 0.

## Exercise 1 (Sprint 2) → `client/src/ex1-reels/`, `server/src/`

- [ ] E1-01 `ReelCard` IntersectionObserver, `play().catch()`, cleanup (Ex 1.1)
- [ ] E1-02 `Reels.module.css` scroll-snap, `object-fit: cover`, marquee, reduced-motion (Ex 1.1)
- [ ] E1-03 Model `EvidenceReel` Mongoose 8, `endorsements` Number (Ex 1.2)
- [ ] E1-04 `PATCH /api/v2/reels/:id/endorse` dùng `$inc`, 404 khi không có (Ex 1.2)
- [ ] E1-05 Sprint 2: nối nút endorse với API; stress test đồng thời, bằng chứng auto-pause → `evidence/ex1-*`

## Exercise 2 (Sprint 3) → `client/src/ex2-realtime/`, `server/src/`

- [ ] E2-01 `useRealtimeRoom` deps `[roomId, dispatch]`, teardown đủ (Ex 2.1)
- [ ] E2-02 Firebase v10 modular client (Ex 2.1)
- [ ] E2-03 Model `Message` + Change Stream → Pusher, chốt tên event (Ex 2.2)
- [ ] E2-04 `verifyFirebaseToken` trả 401 (Ex 2.2)

## Exercise 3 (Sprint 3) → `client/src/ex3-webmcp/`

- [ ] E3-01 `useEvidenceMcp` tool read-only `searchEvidenceClips`, `unregisterTool` (Ex 3.1)
- [ ] E3-02 Tool `sendSupportMessage` có consent gate (Ex 3.2)
- [ ] E3-03 `client/public/llms.txt` (Ex 3.2)
- [ ] E3-04 Sprint 3: bằng chứng 1 WebSocket qua 10 tin, `aria-live="polite"` → `evidence/ex2-*`, `evidence/ex3-*`
