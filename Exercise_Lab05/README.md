# Exercise Lab 05

Một app (client + server) chứa 4 exercise. Mỗi exercise có folder client riêng và route riêng; phần server của Ex 1.2 và Ex 2.2 nằm chung trong `server/` vì cùng dùng MongoDB.

**Thầy chấm exercise nào thì xem đúng dòng của exercise đó trong bảng dưới.**

## 1. Bản đồ exercise

| Exercise | Nội dung | Sprint | Route | Code client | Code server | Task ID |
|---|---|---|---|---|---|---|
| **Ex 0.1** | Pure `useReducer` + Split Context | Sprint 1 | `/ex0` | [client/src/ex0-split-context/](client/src/ex0-split-context/) (`appReducer.js`, `AppProvider.jsx`, `ThemeToggle.jsx`, `Ex0Page.jsx`) | Không có | `E0-xx` |
| **Ex 0.2** | Zero-effect pagination, `@container` | Sprint 1 | `/ex0` | [client/src/ex0-split-context/](client/src/ex0-split-context/) (`EvidenceGrid.jsx`, `EvidenceCard.jsx`, `FilterBar.jsx`) | Không có | `E0-xx` |
| **Ex 1.1** | 60fps reels, IntersectionObserver | Sprint 2 | `/ex1` | [client/src/ex1-reels/](client/src/ex1-reels/) (`ReelCard.jsx`, `Reels.module.css`), video mẫu ở `client/public/reels/` | Không có | `E1-xx` |
| **Ex 1.2** | Express 5, Mongoose 8 `$inc` | Sprint 2 | `/ex1` | [client/src/ex1-reels/](client/src/ex1-reels/) (`Ex1Page.jsx`, `reelsApi.js`: nút endorse gọi API) | [server/src/models/EvidenceReel.js](server/src/models/EvidenceReel.js), [server/src/routes/reels.js](server/src/routes/reels.js), [server/src/seed.js](server/src/seed.js) | `E1-xx` |
| **Ex 2.1** | WebSocket không leak, Firebase modular | Sprint 3 | `/ex2` | [client/src/ex2-realtime/](client/src/ex2-realtime/) (`useRealtimeRoom.js`, `firebase.js`, `useAuthUser.js`, `Ex2Page.jsx`, `chatApi.js`); state phòng và tin ở `ex0-split-context/appReducer.js` | [server/src/firebaseAdmin.js](server/src/firebaseAdmin.js), [server/src/middleware/verifyFirebaseToken.js](server/src/middleware/verifyFirebaseToken.js), [server/src/routes/messages.js](server/src/routes/messages.js) | `E2-01…08` |
| **Ex 2.2** | Change Streams → Pusher | Sprint 3 | `/ex2` | [client/src/ex2-realtime/](client/src/ex2-realtime/) (nhận event `new-message`) | [server/src/models/Message.js](server/src/models/Message.js), [server/src/realtime/changeStream.js](server/src/realtime/changeStream.js), [server/src/realtime/pusher.js](server/src/realtime/pusher.js) | `E2-01…08` |
| **Ex 3.1** | WebMCP `registerTool` read-only | Sprint 3 | `/ex3` | [client/src/ex3-webmcp/](client/src/ex3-webmcp/) (`useEvidenceMcp.js`, `modelContextShim.js`, `Ex3Page.jsx`); shim cài ở `client/src/main.jsx` | Không có | `E3-03`, `E3-04`, `E3-06` |
| **Ex 3.2** | Consent gate, `llms.txt`, Challenge D | Sprint 3 | `/ex3` | [client/src/ex3-webmcp/](client/src/ex3-webmcp/) (`useWebMcpChatTools.js`, `ConsentDialog.jsx`, `consentBridge.js`), [client/public/llms.txt](client/public/llms.txt); nhãn agent ở `ex2-realtime/Ex2Page.jsx` | [server/src/middleware/writeLimiter.js](server/src/middleware/writeLimiter.js), `PATCH /telemetry` trong [server/src/routes/reels.js](server/src/routes/reels.js), `role: 'agent'` trong [server/src/routes/messages.js](server/src/routes/messages.js) | `E3-01`, `E3-02`, `E3-05`, `E3-07` |

> Trạng thái: **cả 4 exercise đã xong**. Trạng thái từng task: [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md). Bằng chứng lưu ở [evidence/](evidence/), tên file bắt đầu bằng `ex0-`, `ex1-`, `ex2-`, `ex3-`.

## 2. Sprint ghép exercise nào

| Sprint | Ghép | Deliverable |
|---|---|---|
| Sprint 1 | Ex 0.1 + 0.2 | Evidence Dashboard Shell; chứng minh `ThemeToggle` không render khi chuyển trang |
| Sprint 2 | Ex 1.1 + 1.2 | Reels nối với `PATCH /api/v2/reels/:id/endorse`; stress test click đồng thời |
| Sprint 3 | Ex 2.1 + 2.2 + 3.1 + 3.2 | Chat real-time + tool `sendSupportMessage`; đúng 1 WebSocket qua 10 tin |

## 3. Ghi chú chấm bài: yêu cầu của đề nằm ở đâu

### Exercise 0 (slide 7, 8, 9, 23) → `/ex0`, folder `client/src/ex0-split-context/`

| Yêu cầu của đề | Nơi thực hiện |
|---|---|
| Reducer thuần `appReducer(state, action)`, không side-effect | `appReducer.js` |
| Tách `AppStateContext` và `AppDispatchContext`; sync `dataset.theme` bằng `useEffect([state.theme])` | `AppProvider.jsx` |
| Sửa bug legacy: `class=` → `className`, logic toggle theme bị đảo | `ThemeToggle.jsx` (chỉ dùng dispatch) |
| Pagination là derived state (`useMemo`), không `useEffect` slice, `key={_id}`, `useState([])` | `EvidenceGrid.jsx`, `EvidenceCard.jsx` |
| Bỏ container cứng 800px: `100dvh`, `@container`, nút 44×44px | `EvidenceGrid.module.css`, `Ex0Page.module.css`, `FilterBar.module.css` |
| Sprint 1: `ThemeToggle` không render khi chuyển trang | [evidence/ex0-render-log.json](evidence/ex0-render-log.json) |

Bằng chứng: `evidence/ex0-01…05-*.png`, `ex0-render-log.json`, `ex0-test-output.txt`.

### Exercise 1 (slide 10, 11, 12, 24, 25) → `/ex1`, folder `client/src/ex1-reels/` và `server/src/`

| Yêu cầu của đề | Nơi thực hiện |
|---|---|
| Feed `100dvh`, `scroll-snap-type: y mandatory`, video `object-fit: cover` | `client/src/ex1-reels/Reels.module.css` (`.feed`, `.reel`, `.video`) |
| `IntersectionObserver({ threshold: 0.75 })`, `play().catch()` chuyển muted, `pause()` khi ra khung, `disconnect()` khi unmount | `client/src/ex1-reels/ReelCard.jsx` |
| Thay `react-ticker` và MUI v4: marquee `@keyframes` + `translate3d`, tắt khi `prefers-reduced-motion` | `ReelCard.jsx` (ticker), `Reels.module.css` (`@keyframes marquee`) |
| Nút ngữ nghĩa: phát/dừng có `aria-pressed`, nút ủng hộ có tên đọc được | `ReelCard.jsx` |
| Schema `likes: String` → `endorsements: Number` (default 0, min 0), `timestamps`, index `{ createdAt: -1, endorsements: -1 }` | `server/src/models/EvidenceReel.js` |
| `PATCH /api/v2/reels/:id/endorse` dùng `findByIdAndUpdate` + `$inc`, 404 khi không có; Express 5 không try/catch | `server/src/routes/reels.js` |
| Fetch có `AbortController`, kiểm `res.ok`, số lượt lấy từ server | `client/src/ex1-reels/Ex1Page.jsx`, `reelsApi.js` |
| Sprint 2: auto-pause khi lướt nhanh; stress test click đồng thời | [evidence/ex1-autoplay-log.json](evidence/ex1-autoplay-log.json), [evidence/ex1-stress.txt](evidence/ex1-stress.txt), test `is atomic` trong `server/src/routes/reels.test.js` |

Bằng chứng: `evidence/ex1-01…04-*.png`, `ex1-autoplay-log.json` (sau khi lướt nhanh chỉ 1 video phát, đúng video đang hiện), `ex1-stress.txt` (50 request đồng thời tăng đúng 50; bản read-modify-write đối chứng chỉ tăng 1).

### Exercise 2 (slide 13, 14, 20, 21, 22, 32) → `/ex2`, folder `client/src/ex2-realtime/` và `server/src/`

| Yêu cầu của đề | Nơi thực hiện |
|---|---|
| Schema chat chuẩn hoá: `roomId`, `senderUid`, `senderName`, `role`, `text` (≤ 500), `timestamps`, index `{ roomId: 1, createdAt: -1 }` | `server/src/models/Message.js` |
| Firebase Admin xác thực ID token; thiếu token → 401 `Missing token`, token sai → 401 `Unauthorized` | `server/src/middleware/verifyFirebaseToken.js`, `server/src/firebaseAdmin.js` (import modular `firebase-admin/app`, `firebase-admin/auth`) |
| `POST /api/v2/rooms/:roomId/messages` sau token guard; người gửi lấy từ token, bỏ qua `senderUid` trong body. `GET` trả 50 tin gần nhất | `server/src/routes/messages.js` |
| Change Stream `$match: { operationType: 'insert' }` → `pusher.trigger('room-<roomId>', 'new-message', …)`; lỗi thì đóng stream và mở lại sau 1 giây | `server/src/realtime/changeStream.js`, khởi động trong `server/src/server.js` |
| Firebase client SDK modular (`initializeApp`, `getAuth`, `signInWithPopup`), không dùng v8 `firebase.auth()` | `client/src/ex2-realtime/firebase.js`, `useAuthUser.js` |
| Hook Pusher deps `[roomId, dispatch]` (không có `messages`), cleanup `unbind_all` → `unsubscribe` → `disconnect` | `client/src/ex2-realtime/useRealtimeRoom.js` |
| Tin nhắn đi qua reducer chung (`SET_ROOM`, `SET_MESSAGES`, `APPEND_MESSAGE` bỏ qua trùng `_id` và khác phòng) | `client/src/ex0-split-context/appReducer.js` |
| Danh sách tin `role="log"` `aria-live="polite"`, ô gửi khoá khi chưa đăng nhập, gửi kèm `Authorization: Bearer` | `client/src/ex2-realtime/Ex2Page.jsx`, `chatApi.js` |
| Sprint 3: đúng 1 WebSocket qua 10 tin (đo thêm 50 tin và đổi phòng) | [evidence/ex2-websocket-log.json](evidence/ex2-websocket-log.json) |

Bằng chứng:
- `ex2-websocket-log.json` và `ex2-01…04-*.png`: tin được ghi thẳng vào MongoDB bằng `mongosh` (không qua API), Change Stream đẩy qua Pusher tới Edge. `pusherSocketsOpen` luôn là 1 sau 10 tin và sau 60 tin. Đổi phòng thì đóng 1 socket và mở 1 socket mới. 5 tin của phòng cũ ghi sau khi đổi phòng không hiện. Lúc load có 2 socket created và 1 closed vì React StrictMode ở dev chạy effect hai lần; đây cũng là bằng chứng cleanup có chạy.
- `ex2-auth.txt`: gọi API thật. Không có token → 401, token giả → 401, ID token Firebase thật → 201 với `senderUid` lấy từ token (body cố gửi `senderUid: 'hacker'` nhưng bị bỏ qua), phòng sai → 400. ID token lấy bằng `createCustomToken` + `signInWithCustomToken` cho user kiểm thử `lab05-evidence-bot`, không in token ra file.
- `ex2-test-output.txt`: toàn bộ test server và client.

### Exercise 3 (slide 15, 16, 17, 27, 28 Challenge D, 31) → `/ex3`, folder `client/src/ex3-webmcp/`

Chưa trình duyệt nào có sẵn `navigator.modelContext`, còn `@webmcp/runtime` ở slide 31 không tồn tại trên npm (`npm view` trả 404). Vì vậy bài dùng **shim tự viết** `modelContextShim.js` theo đúng API của slide (`registerTool`, `unregisterTool`, `execute(args, client)`, `client.requestUserInteraction`). Shim chỉ được cài khi trình duyệt chưa có API thật. Shim có thêm `listTools` và `callTool` để trang `/ex3` giả lập một agent gọi tool.

| Yêu cầu của đề | Nơi thực hiện |
|---|---|
| `registerTool` trong `useEffect`, guard `'modelContext' in navigator`, `unregisterTool` khi unmount | `useEvidenceMcp.js`, `useWebMcpChatTools.js` |
| Ex 3.1: `searchEvidenceClips` với `readOnlyHint: true`, đọc state client-side (danh sách reel đã tải), không gọi network | `useEvidenceMcp.js` |
| Ex 3.2: `sendSupportMessage` gọi `await client.requestUserInteraction({ reason })` **trước** khi gọi network; huỷ thì throw `Action canceled by user` | `useWebMcpChatTools.js` |
| Challenge D (slide 28): tool nguy hiểm `mutateReelTelemetry` có consent gate; server `PATCH /api/v2/reels/:id/telemetry` cần token, chỉ nhận 2 field, có min/max | `useWebMcpChatTools.js`, `server/src/routes/reels.js`, `server/src/models/EvidenceReel.js` |
| Hộp thoại xác nhận: `<dialog>` + `showModal()`, hiện đúng tool và tham số, nút Huỷ nhận focus trước, Esc là huỷ | `ConsentDialog.jsx` |
| Tin do agent khởi tạo (slide 17): lưu `role: 'agent'`, ở `/ex2` hiện nhãn "Agent · đã duyệt" | `server/src/routes/messages.js`, `ex2-realtime/Ex2Page.jsx` |
| `/public/llms.txt`: API schema, rate limit, chính sách bảo mật, cảnh báo prompt injection | `client/public/llms.txt` (chỉ ghi những gì code thật sự làm) |
| Rate limit được công bố trong `llms.txt`: route ghi 10 request/phút/IP, vượt thì 429 | `server/src/middleware/writeLimiter.js`, gắn ở `server/src/app.js` |
| React 9 refactor (slide 16): bỏ `styled-components`, `phosphor-react` | App dùng CSS Modules + `lucide-react` từ đầu, không có code cũ cần thay |

Bằng chứng (`ex3-webmcp-log.json`, `ex3-01…06-*.png`, Edge thật, không có bước tay):
- Load `/ex3`: 3 tool, `searchEvidenceClips` là `readOnlyHint: true`. Gọi tool này: có kết quả, không mở hộp thoại, 0 request ghi.
- `sendSupportMessage` → hộp thoại hiện đúng tham số (`ex3-02`), nút Huỷ có focus. **Huỷ**: tool trả `Action canceled by user`, **0 request ghi**, số tin trong phòng không đổi.
- **Đồng ý**: đúng 1 `POST /api/v2/rooms/hen-ho/messages`, tin lưu với `role: 'agent'` và `senderUid` lấy từ token, tab `/ex2` nhận tin qua Pusher kèm nhãn agent (`ex3-04`). Ảnh có 3 tin agent: 2 tin đầu (15:41, 15:42) là của hai lần chạy script trước bị lỗi ở bước chờ, nhưng tin vẫn được gửi thật qua đúng luồng xác nhận.
- `mutateReelTelemetry` → Đồng ý: fps trong DB đổi 59.8 → 59.9, bảng trên trang cập nhật (`ex3-05`). Sau đó script trả DB về 59.8.
- Rời `/ex3` sang `/ex0`: `listTools()` từ 3 về **0**, không còn tool ma.
- 12 POST liên tiếp: 8 lần 401 rồi 429. Hai lần ghi thật ở trên đã dùng 2 trong 10 lượt của cùng cửa sổ 1 phút.
- `ex3-test-output.txt`: toàn bộ test (server 46, client 100).

Đăng nhập trong script bằng custom token của user kiểm thử `lab05-evidence-bot` (`signInWithCustomToken` qua đúng module Firebase app đang dùng). Token chỉ nằm trong bộ nhớ của script.

## 4. Chạy

```bash
# MongoDB: container mongo:8.0 có sẵn, chạy replica set rs0 (Change Streams ở Ex 2 cần replica set).
# Máy khác thì tạo mới:
#   docker run -d --name msis207-lab04-mongo -p 27017:27017 mongo:8.0 --replSet rs0 --bind_ip_all
#   docker exec msis207-lab04-mongo mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"
docker start msis207-lab04-mongo
cp .env.example .env          # trong Exercise_Lab05/; Ex 2 cần thêm key Pusher và Firebase (xem comment trong file)

cd server && npm install && npm run seed && npm run dev   # http://localhost:3001
cd ../client && npm install && npm run dev                # http://localhost:5173
```

Kiểm chứng: `npm test` và `npm run lint` ở `client/`, `npm test` ở `server/` (test server dùng `mongodb-memory-server`, không cần Docker; test Change Stream tự dựng replica set trong bộ nhớ).

Thiếu key Pusher hoặc Firebase trong `.env` thì `/ex0` và `/ex1` vẫn chạy bình thường. Riêng `/ex2` chỉ báo thiếu cấu hình, không làm sập app.

### Video mẫu (Ex 1)

4 clip trong [client/public/reels/](client/public/reels/) là video giả lập (màu nền + test pattern + tên clip), dọc 360×640, 4 giây, khoảng 90 KB mỗi file. Tạo bằng ffmpeg:

```bash
ffmpeg -f lavfi -i "color=c=0x1b2a4a:s=360x640:r=30:d=4" -f lavfi -i "testsrc2=s=360x200:r=30:d=4" \
  -filter_complex "[0][1]overlay=0:220,drawtext=fontfile='C\:/Windows/Fonts/arialbd.ttf':text='Himass M416 Erangel':fontcolor=white:fontsize=26:x=(w-text_w)/2:y=120" \
  -c:v libx264 -pix_fmt yuv420p -profile:v baseline -crf 30 -movflags +faststart -an clip-1.mp4
```
