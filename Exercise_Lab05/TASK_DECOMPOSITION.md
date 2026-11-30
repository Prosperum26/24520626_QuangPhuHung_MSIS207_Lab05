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
| [x] E0-09 | Bằng chứng Sprint 1: `ThemeToggle` không render khi chuyển trang, lọc, đổi theme | `evidence/ex0-render-log.json` (đo bằng hook của React DevTools trên Edge, có kiểm ngược), `evidence/ex0-0*.png` | Log ghi `ThemeToggle` 0 lần render ở cả 4 thao tác |

### Bug legacy phải sửa (slide 4, 7, 8)

`class=` → `className`; logic toggle `dataset.theme` bị đảo; side-effect trong reducer; `useState("")` cho mảng → `useState([])`; `useEffect` slice thứ cấp → `useMemo`; key bằng index → `_id`; container cứng 800px.

### Commit (≥ 2, slide 9)

1. `feat(ex0): pure app reducer and split context provider`: E0-01, E0-02
2. `feat(ex0): sample evidence data`: E0-03
3. `feat(ex0): theme toggle using dispatch only`: E0-04
4. `feat(ex0): derived evidence grid with filter and pagination`: E0-05, E0-06
5. `feat(ex0): evidence dashboard page with container queries`: E0-07, E0-08
6. `docs(ex0): screenshots, render log and ai audit entry`: E0-09

### Kiểm chứng

`npm test`, `npm run lint`, `npm run build` trong `client/`; `grep -c useEffect client/src/ex0-split-context/EvidenceGrid.jsx` ra 0.

## Exercise 1 (Sprint 2) → `client/src/ex1-reels/`, `server/src/`

Nguồn: slide 10, 11, 12, 24, 25 trong [docs/Context.md](../docs/Context.md).

### Môi trường

- MongoDB: dùng lại container có sẵn `msis207-lab04-mongo` (mongo:8.0, standalone), database riêng `lab05_exercise`. Ex 1 không cần Change Streams nên standalone đủ; replica set để Ex 2 tính.
- `Exercise_Lab05/.env` (gitignored): `MONGODB_URI=mongodb://localhost:27017/lab05_exercise`, `PORT=3001`, `CLIENT_ORIGIN=http://localhost:5173`, `VITE_API_URL=http://localhost:3001`. Sửa `.env.example` cho khớp.
- Video: 4 clip mp4 dọc 360×640, 4 giây, tạo một lần bằng ffmpeg (test pattern + chữ tên clip), mỗi file khoảng 100–200 KB, commit ở `client/public/reels/`. Lệnh tạo ghi trong README Exercise.
- Test server: `mongodb-memory-server` (đã cài), không đụng DB thật.

### Contract

**Model `EvidenceReel`** (slide 25), file `server/src/models/EvidenceReel.js`:

| Field | Kiểu |
|---|---|
| `title` | String, required, trim |
| `tag` | String, enum `Himass` / `TanVuu`, required (thêm so với slide để lọc theo người chơi ở Ex 3) |
| `videoUrl` | String, required |
| `fps` | Number, required, default 60 |
| `verticalRecoilDeg` | Number, required |
| `endorsements` | Number, default 0, min 0 |
| timestamps | `{ timestamps: true }`; index `{ createdAt: -1, endorsements: -1 }` |

**API** (Express 5, không try/catch, lỗi async tự vào error handler):

| Method | Path | Trả về |
|---|---|---|
| GET | `/api/v2/reels` | 200, mảng reel mới nhất trước |
| PATCH | `/api/v2/reels/:id/endorse` | 200 reel sau khi `$inc` (`{ new: true, runValidators: true }`); 404 `{ error: 'Reel not found' }`; 400 `{ error: 'Invalid reel id' }` khi id không phải ObjectId |

Cấm read-modify-write (`findById` → `++` → `save()`).

**Client:** `reelsApi.js` có `fetchReels(signal)` và `endorseReel(id)`, kiểm `res.ok`. `Ex1Page` giữ `reels` bằng `useState([])`, fetch trong `useEffect` có `AbortController` và cleanup `abort()`; endorse xong thì thay đúng reel theo `_id` bằng dữ liệu server trả về.

**ReelCard** (slide 10, 24): `IntersectionObserver({ threshold: 0.75 })`, vào khung thì `play().catch(() => setMuted(true))`, ra khung thì `pause()`, unmount thì `disconnect()`. Nút phát/dừng có `aria-pressed`; nút endorse hiện số lượt. Dải telemetry chạy ngang bằng `@keyframes` + `translate3d`, tắt khi `prefers-reduced-motion: reduce`.

### Task

| ID | Việc | File | Xong khi |
|---|---|---|---|
| [x] E1-01 | Tạo 4 video mẫu bằng ffmpeg; `.env` và `.env.example` trỏ container Lab04 | `client/public/reels/*.mp4`, `.env.example`, `README.md` | 4 file mp4 phát được trong trình duyệt, tổng < 1 MB |
| [x] E1-02 | Model `EvidenceReel` + script seed 4 reel (chỉ seed khi collection rỗng) | `models/EvidenceReel.js`, `models/EvidenceReel.test.js`, `seed.js`, `package.json` (`npm run seed`) | Test: thiếu field bắt buộc thì lỗi validate, `endorsements` mặc định 0, không nhận số âm |
| [x] E1-03 | `GET /api/v2/reels` và `PATCH /api/v2/reels/:id/endorse` dùng `$inc` | `routes/reels.js`, `routes/reels.test.js`, `app.js` | Test: GET trả danh sách; PATCH tăng 1; 404; 400; **50 PATCH song song → `endorsements` đúng 50** |
| [x] E1-04 | `ReelCard` + `Reels.module.css`: scroll-snap, `object-fit: cover`, observer, `play().catch()`, ticker, reduced-motion | `ReelCard.jsx`, `ReelCard.test.jsx`, `Reels.module.css` | Test (mock `IntersectionObserver` và `play`): vào khung thì play, ra khung thì pause, unmount thì disconnect, play bị từ chối thì chuyển muted |
| [x] E1-05 | `reelsApi.js` + `Ex1Page` nối feed với API, route `/ex1` | `reelsApi.js`, `Ex1Page.jsx`, `Ex1Page.test.jsx`, `../App.jsx` | Test (mock `fetch`): hiện reel, bấm endorse thì số tăng theo server, unmount thì abort; lỗi mạng hiện thông báo |
| [x] E1-06 | Bằng chứng Sprint 2 trên Edge thật: lướt nhanh thì chỉ 1 video đang phát; 50 request endorse đồng thời lên server thật → counter tăng đúng 50; ảnh desktop và mobile | `evidence/ex1-*.png`, `evidence/ex1-autoplay-log.json`, `evidence/ex1-stress.txt` | File có trong `evidence/` |

### Commit

1. `docs(ex1): plan exercise 1 tasks and contract`
2. `chore(ex1): sample reel videos and local mongo env`: E1-01
3. `feat(ex1-server): evidence reel model and seed`: E1-02
4. `feat(ex1-server): atomic endorse endpoint with $inc`: E1-03
5. `feat(ex1): reel card with intersection observer autoplay`: E1-04
6. `feat(ex1): reels feed wired to endorse api`: E1-05
7. `docs(ex1): sprint 2 evidence`: E1-06

### Kiểm chứng

Client: `npm test`, `npm run lint`, `npm run build`. Server: `npm test`. `grep -rn "\.save()\|findById(" server/src/routes` ra 0 dòng.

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
