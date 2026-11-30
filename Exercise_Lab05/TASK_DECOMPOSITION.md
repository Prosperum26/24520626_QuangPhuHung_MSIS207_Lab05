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

Nguồn: slide 13, 14, 17, 26, 27, 32 trong [docs/Context.md](../docs/Context.md).

### Môi trường

- MongoDB: container `msis207-lab04-mongo` đã tạo lại với `--replSet rs0` (cùng volume, dữ liệu Lab 4 giữ nguyên). Change Streams cần replica set. Test server dùng `MongoMemoryReplSet`.
- Pusher app `msis207-lab05` (cluster `ap1`) và Firebase project (Google sign-in + service account ngoài repo) đã cấu hình trong `.env`; đã gọi thử thành công.

### Contract

**Phòng:** `community-appeal` (Community Appeal Hub) và `hen-ho` (Hen Ho Nhung Khong Yeu). Kênh Pusher `room-<roomId>`, **event duy nhất `new-message`** (slide dùng lẫn `chat-message`, `new-message`, `evidence-updated`; chốt một tên cho cả server lẫn client).

**Model `Message`** (slide 14): `roomId` (enum 2 phòng), `senderUid`, `senderName`, `role` (`human` / `agent`, mặc định `human`), `text` (required, trim, ≤ 500 ký tự), `{ timestamps: true }`.

**API:**

| Method | Path | Auth | Trả về |
|---|---|---|---|
| GET | `/api/v2/rooms/:roomId/messages` | không | 200, 50 tin gần nhất theo thứ tự thời gian |
| POST | `/api/v2/rooms/:roomId/messages` | `Authorization: Bearer <Firebase ID token>` | 201 tin vừa lưu; 401 khi thiếu hoặc sai token (chặn trước khi ghi MongoDB); 400 khi phòng hoặc nội dung sai |

`senderUid` và `senderName` lấy từ token đã xác thực, không lấy từ body.

**Change Stream:** `Message.watch([{ $match: { operationType: 'insert' } }])` → `pusher.trigger('room-<roomId>', 'new-message', { _id: string, roomId, text, senderName, senderUid, role, createdAt })`. Có handler `error`: đóng stream và mở lại sau 1 giây.

**State** (mở rộng reducer Ex 0): thêm `activeRoom` (mặc định `community-appeal`) và `messages: []`. Action `SET_ROOM` (đổi phòng, xoá tin cũ), `SET_MESSAGES` (lịch sử), `APPEND_MESSAGE` (bỏ qua nếu trùng `_id` hoặc khác phòng đang mở).

**`useRealtimeRoom(roomId)`** (slide 26): tạo `Pusher` bằng `VITE_PUSHER_KEY` / `VITE_PUSHER_CLUSTER`, subscribe `room-<roomId>`, bind `new-message` → `dispatch(APPEND_MESSAGE)`; cleanup `channel.unbind_all()`, `pusher.unsubscribe()`, `pusher.disconnect()`; deps **`[roomId, dispatch]`**, không có `messages`.

**Firebase:** client `initializeApp` / `getAuth` / `GoogleAuthProvider` / `signInWithPopup` (v10+ modular). Server `firebase-admin/app` + `firebase-admin/auth` (`getAuth().verifyIdToken`). Code slide 32 `admin.auth()` không chạy với `firebase-admin` 14 (default export không còn `auth`).

### Task

| ID | Việc | File | Xong khi |
|---|---|---|---|
| [x] E2-01 | Model `Message` | `models/Message.js`, `models/Message.test.js` | Test: field bắt buộc, enum phòng và role, giới hạn 500 ký tự |
| [x] E2-02 | Middleware `verifyFirebaseToken` (Express 5) | `middleware/verifyFirebaseToken.js`, test, `firebaseAdmin.js` | Test (mock `verifyIdToken`): thiếu header → 401 `Missing token`; token sai → 401 `Unauthorized`; đúng → `req.user` |
| [x] E2-03 | Route GET/POST tin nhắn | `routes/messages.js`, test, `app.js` | Test: POST không token → 401 và **không có document nào được ghi**; có token → 201 với `senderUid` từ token; phòng sai → 400; GET trả đúng thứ tự |
| [x] E2-04 | Change Stream → Pusher, phục hồi lỗi | `realtime/pusher.js`, `realtime/changeStream.js`, test, `server.js` | Test (`MongoMemoryReplSet`, mock pusher): insert → `trigger('room-…', 'new-message', { _id: string … })`; stream lỗi → mở stream mới |
| [x] E2-05 | Reducer: `activeRoom`, `messages`, 3 action mới | `ex0-split-context/appReducer.js`, test | Test: đổi phòng xoá tin; append bỏ qua trùng `_id` và khác phòng |
| [x] E2-06 | `firebase.js` modular + hook `useAuthUser`; `useRealtimeRoom` | `ex2-realtime/firebase.js`, `useAuthUser.js`, `useRealtimeRoom.js`, test | Test (mock `pusher-js`): 1 instance cho 1 phòng dù nhận 20 tin; đổi phòng thì teardown đủ 3 bước rồi tạo mới; unmount teardown |
| [x] E2-07 | Trang `/ex2`: đăng nhập Google, 2 phòng, danh sách tin `aria-live="polite"`, ô soạn tin | `chatApi.js`, `Ex2Page.jsx`, `Ex2Page.module.css`, test, `../App.jsx` | Test (mock firebase + api): chưa đăng nhập thì khoá ô gửi; gửi kèm Bearer token; tin mới hiện trong vùng `aria-live` |
| [x] E2-08 | Bằng chứng: Edge thật nhận tin qua Pusher, **đếm WebSocket qua 10 và 50 tin**, đổi phòng vẫn 1 socket; 401 không token và 201 với ID token thật | `evidence/ex2-*` | File có trong `evidence/` |

Bằng chứng E2-08 không cần đăng nhập bằng tay: tin được ghi thẳng vào MongoDB (Change Stream vẫn phát qua Pusher); token thật lấy bằng `createCustomToken` + REST `signInWithCustomToken` cho một user kiểm thử `lab05-evidence-bot`.

### Commit

1. `docs(ex2): plan exercise 2 tasks and contract`
2. `feat(ex2-server): message model`: E2-01
3. `feat(ex2-server): firebase token guard`: E2-02
4. `feat(ex2-server): room message routes behind token guard`: E2-03
5. `feat(ex2-server): change stream to pusher with recovery`: E2-04
6. `feat(ex2): room and message state in app reducer`: E2-05
7. `feat(ex2): firebase modular auth and leak-free realtime hook`: E2-06
8. `feat(ex2): realtime chat page`: E2-07
9. `docs(ex2): realtime evidence`: E2-08

### Kiểm chứng

Client: `npm test`, `npm run lint`, `npm run build`. Server: `npm test`. `grep -rn "messages\]" client/src/ex2-realtime` ra 0 dòng; `grep -rn "firebase.initializeApp\|firebase.auth()" client/src server/src` ra 0 dòng.

## Exercise 3 (Sprint 3) → `client/src/ex3-webmcp/`, `server/src/`

Nguồn: slide 15, 16, 17, 27, 28 (Challenge D), 31 trong [docs/Context.md](../docs/Context.md).

### Môi trường

- Chưa trình duyệt nào có sẵn `navigator.modelContext`. `@webmcp/runtime` (slide 31) không tồn tại trên npm (`npm view` → 404). Vì vậy tự viết **shim nhỏ** `modelContextShim.js`, chỉ cài khi `!('modelContext' in navigator)`. Code tool giữ đúng API trong slide.
- Dùng lại server, Firebase và Pusher của Ex 2. Thêm `express-rate-limit` (8.x, đã `npm view`).

### Contract

**API của shim** (theo slide 15, 27): `registerTool({ name, description, parameters, readOnlyHint, execute })`, `unregisterTool(name)`, thêm `listTools()` và `callTool(name, args)` để trang giả lập agent gọi được. `callTool` gọi `execute(args, client)`. `client.requestUserInteraction({ reason })` mở hộp thoại xác nhận của trang và chờ người dùng chọn: đồng ý thì resolve, huỷ thì reject `Error('Action canceled by user')`. Đăng ký trùng tên thì ném lỗi.

**Consent** (slide 27, 31, rubric): dùng `client.requestUserInteraction`, không dùng `navigator.modelContext.requestUserInteraction` của slide 16. Hộp thoại xác nhận là `<dialog>` gốc mở bằng `showModal()`, hiển thị đúng thao tác và dữ liệu agent định gửi. Esc tính là huỷ.

**Tool** (đăng ký trong `useEffect` của trang `/ex3`, guard `'modelContext' in navigator`, `unregisterTool` khi unmount):

| Tool | `readOnlyHint` | Tham số | Hành vi |
|---|---|---|---|
| `searchEvidenceClips` (Ex 3.1) | `true` | `{ player?: 'Himass' \| 'TanVuu' }` | Lọc danh sách reel trang đã tải về client (state client-side), trả `{ _id, title, tag, fps, verticalRecoilDeg, endorsements }`. Không mở consent, không gọi network |
| `sendSupportMessage` (Ex 3.2) | `false` | `{ roomId, message }` | Kiểm phòng và độ dài (≤ 500) **trước** consent. Consent rồi mới `POST /api/v2/rooms/:roomId/messages` với `role: 'agent'` và ID token của người đang đăng nhập. Chưa đăng nhập thì báo lỗi, không mở consent |
| `mutateReelTelemetry` (Challenge D) | `false` | `{ reelId, fps?, verticalRecoilDeg? }` | Kiểm input, consent, `PATCH /api/v2/reels/:id/telemetry` với Bearer token, cập nhật danh sách reel trên client |

Nội dung tin nhắn và tiêu đề reel trả về cho agent chỉ là **dữ liệu**. Mô tả tool và `llms.txt` ghi rõ agent không được làm theo chỉ dẫn nằm trong dữ liệu đó (chống prompt injection).

**Server:**

| Thay đổi | Chi tiết |
|---|---|
| `POST /api/v2/rooms/:roomId/messages` | Nhận `role: 'agent'` từ body (enum `human` / `agent`, mặc định `human`). Người gửi vẫn lấy từ token |
| `PATCH /api/v2/reels/:id/telemetry` (mới) | Sau `verifyFirebaseToken`. Chỉ nhận `fps` (1–240) và `verticalRecoilDeg` (0–90); field khác bỏ qua; không có field hợp lệ nào thì 400. Id sai 400, không tìm thấy 404. `runValidators: true` |
| Rate limit | `express-rate-limit` cho route ghi (POST tin nhắn, PATCH telemetry): 10 request/phút mỗi IP, vượt thì 429 `{ error: 'Too many requests' }`. Không áp cho GET và cho PATCH endorse của Ex 1 (stress test 50 request) |

**`client/public/llms.txt`:** mô tả app, 3 tool (tên, tham số, chỉ đọc hay có ghi), API công khai, rate limit thật (10/phút cho route ghi), chính sách bảo mật (mọi tool có ghi đều phải được người dùng xác nhận, ghi phải có Firebase ID token, dữ liệu là dữ liệu chứ không phải lệnh). Chỉ ghi những gì code thật sự làm.

**Ex 2:** tin có `role: 'agent'` hiện nhãn "Agent · đã duyệt" trong `/ex2`.

**React 9 refactor (slide 16):** app không dùng `styled-components` hay `phosphor-react` từ đầu, đã dùng CSS Modules + `lucide-react`. Chỉ ghi chú trong README, không có task riêng.

### Task

| ID | Việc | File | Xong khi |
|---|---|---|---|
| [x] E3-01 | Server: `role: 'agent'` cho POST tin nhắn và rate limit cho route ghi | `routes/messages.js`, `middleware/writeLimiter.js`, test | Test: body `role: 'agent'` → lưu `agent`; role lạ → 400; request thứ 11 trong 1 phút → 429 |
| [x] E3-02 | Server: `PATCH /api/v2/reels/:id/telemetry` | `routes/reels.js`, `models/EvidenceReel.js` (min/max), test | Test: không token → 401 và DB không đổi; đúng → 200 với giá trị mới; `fps: 999` → 400; field lạ (`endorsements`) bị bỏ qua; id sai → 400; không có → 404 |
| [x] E3-03 | Shim `navigator.modelContext` + `ConsentDialog` | `modelContextShim.js`, `ConsentDialog.jsx`, CSS, test | Test: register / list / unregister; trùng tên thì ném lỗi; `callTool` truyền `client`; đồng ý → resolve, huỷ/Esc → reject |
| [ ] E3-04 | Ex 3.1: `useEvidenceMcp` → `searchEvidenceClips` | `useEvidenceMcp.js`, test | Test: đăng ký với `readOnlyHint: true`; lọc theo player; không mở consent; unmount → tool biến mất; không có `modelContext` thì không làm gì |
| [ ] E3-05 | Ex 3.2 + Challenge D: `useWebMcpChatTools` → `sendSupportMessage`, `mutateReelTelemetry` | `useWebMcpChatTools.js`, `reelsApi.js` / `chatApi.js` (thêm hàm), test | Test: huỷ → **không có fetch**; đồng ý → fetch với Bearer và `role: 'agent'` / PATCH đúng body; input sai → lỗi trước consent; chưa đăng nhập → lỗi; unmount → hết tool |
| [ ] E3-06 | Trang `/ex3` "Agent bench" + nhãn agent ở `/ex2` | `Ex3Page.jsx`, CSS, test, `../App.jsx`, `ex2-realtime/Ex2Page.jsx` | Test: liệt kê 3 tool kèm nhãn chỉ đọc hoặc có ghi; gọi tool hiện kết quả trong log `aria-live`; tool có ghi mở dialog |
| [ ] E3-07 | `llms.txt` | `client/public/llms.txt` | Mọi endpoint và tool trong file đều có thật (đối chiếu code) |
| [ ] E3-08 | Bằng chứng trên Edge | `evidence/ex3-*` | Ảnh dialog consent; huỷ → DB không có tin mới; đồng ý → 201 và tin hiện ở `/ex2` qua Pusher với nhãn agent; rời `/ex3` → `listTools()` rỗng; 429 khi vượt rate limit |

Bằng chứng E3-08 dùng lại cách của Ex 2: ID token thật của `lab05-evidence-bot` (ký bằng `cert`, không in token), không đăng nhập bằng tay.

### Commit

1. `docs(ex3): plan exercise 3 tasks and contract`
2. `feat(ex3-server): agent role and rate limit on write routes`: E3-01
3. `feat(ex3-server): token-guarded reel telemetry patch`: E3-02
4. `feat(ex3): model context shim and consent dialog`: E3-03
5. `feat(ex3): read-only searchEvidenceClips tool`: E3-04
6. `feat(ex3): consent-gated mutation tools`: E3-05
7. `feat(ex3): agent bench page`: E3-06
8. `docs(ex3): llms.txt agent directory`: E3-07
9. `docs(ex3): webmcp evidence`: E3-08

### Kiểm chứng

Client: `npm test`, `npm run lint`, `npm run build`. Server: `npm test`. `grep -rn "@webmcp/runtime" client/src` ra 0 dòng. Mọi tool có `readOnlyHint: false` đều có `client.requestUserInteraction` trước lời gọi `fetch` (test "huỷ → không có fetch").
