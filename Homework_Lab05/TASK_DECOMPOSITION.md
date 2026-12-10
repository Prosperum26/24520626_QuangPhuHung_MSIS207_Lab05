# WBS — Homework Lab 05

> Một app chung, task chia theo homework. Mỗi task ghi rõ folder để thầy đối chiếu với [README.md](README.md).
> Quy trình giống Exercise: contract trước, test đỏ trước, mỗi task một commit.

## Quyết định đã chốt

| # | Vấn đề | Chốt | Lý do |
|---|---|---|---|
| D1 | `voterHash` (slide 30 ghi `sha256(ip + uid)`) | `sha256(uid)` | Sau proxy của Render, IP thay đổi theo request, nên cùng một người có thể ký nhiều lần. Dùng uid thì mỗi tài khoản Google chỉ ký được một lần |
| D2 | `draftCommunityAppeal` lưu ở đâu | Collection `Appeal`, `status: 'staged'`, hiển thị ở `/copilot` | "Stage" nghĩa là lưu nháp chờ người duyệt, không đăng thẳng vào chat |
| D3 | Deploy | MongoDB Atlas M0 + Render (API) + Firebase Hosting (client). Người dùng tự tạo service, agent chuẩn bị config | Secret không đi qua phiên AI |
| D4 | Giao diện | "Esports broadcast": nền tối, thanh scorebug trên cùng, chữ số tabular, accent đỏ/vàng kiểu lower-third | Khác giao diện các lab trước |

## Contract dùng chung

**Client state (`client/src/context/appReducer.js`).** H0 chỉ làm phần `theme`. Mỗi homework bổ sung phần của mình vào cùng reducer:

| Khóa | Kiểu | Thêm ở | Action |
|---|---|---|---|
| `theme` | `'dark' \| 'light'` | H0-02 | `TOGGLE_THEME` |
| `reelFilter` | `{ player: null \| 'Himass' \| 'TanVuu', stage: null \| Stage }` | H1-06 | `SET_REEL_FILTER` |
| `activeRoom`, `messages` | `{ activeRoom: RoomId, messages: ChatMessage[] }` | H3-03 | `SET_ROOM`, `SET_MESSAGES`, `APPEND_MESSAGE` |

**Model `EvidenceReel` (H0-04).**

```js
{ title, player: 'Himass'|'TanVuu', stage: 'Qualifier'|'Group Stage'|'Grand Final',
  videoUrl, recordedAt: Date,
  telemetry: { fps (1..240), verticalRecoilDeg (0..90), syncOffsetMs (>= 0) },
  endorsements: Number (>= 0) }
```

**Mốc ban (H0-04).** Đây là hằng số trong `server/src/data/caseTimeline.js`, không lưu thành collection. Mỗi mục có dạng `{ player, bannedAt, source, reason }`, ngày ban là 23/09/2026 (slide 19). Dữ liệu này mô phỏng theo đề, không phải log thật.

**API (chi tiết hoá ở từng homework):**

| Method + path | Auth | Kết quả | Task |
|---|---|---|---|
| `GET /api/v2/reels` | không | mảng reel, mới nhất trước | H1-03 |
| `POST /api/v2/reels/:id/signatures` (+ alias `PATCH /:id/endorse`) | Bearer | 201 `{ endorsements }`, 409 nếu đã ký, 404 nếu không có reel | H1-02 |
| `GET /api/v2/reels/:id/telemetry` | không | `{ reelId, telemetry, badge }` | H2-02 |
| `GET /api/v2/reels/:id/ban-timeline` | không | `{ recordedAt, bannedAt, deltaMs, ... }` | H2-02 |
| `POST /api/v2/appeals`, `GET /api/v2/appeals` | Bearer khi ghi | `Appeal` có `status: 'staged'` | H2-04 |
| `GET/POST /api/v2/rooms/:roomId/messages` | Bearer khi ghi | 50 tin gần nhất (cũ trước); POST 201 tin đã lưu | H3-01 |

**Auth.** Client lấy Firebase ID token rồi gửi qua header `Authorization: Bearer <token>`. Server chạy `verifyFirebaseToken`, trả 401 `Missing token` hoặc 401 `Unauthorized`, và đặt `req.user`. HW1 cũng cần auth (`voterHash` lấy từ uid), nên phần này nằm ở H0.

## H0: Nền dùng chung → `client/src/context/`, `client/src/lib/`, `client/src/shell/`, `server/src/`

- [x] H0-01 Scaffold client/server, smoke test
- [x] H0-02 `appReducer` (thuần) + `AppProvider` Split Context, sync `data-theme` lên `<html>`
  - Test: toggle theme, không mutate, action lạ thì throw, hook dùng ngoài provider thì throw
- [x] H0-03 `server/src/db.js` `connectDb(uri)` + helper test `test/memoryDb.js` (replica set trong bộ nhớ); `server.js` dùng `connectDb`
  - Test: kết nối được, `readyState === 1`; thiếu URI thì throw
- [x] H0-04 Model `EvidenceReel` + `data/caseTimeline.js` (reel mẫu + mốc ban 23/09/2026) + `npm run seed`; copy 4 clip vào `client/public/reels/`
  - Test: validator (player/stage enum, giới hạn telemetry); seed chỉ chạy khi collection rỗng
- [x] H0-05 Auth server: `firebaseAdmin.js` (modular v14, khởi tạo lười) + `middleware/verifyFirebaseToken.js`
  - Test: thiếu header → 401 `Missing token`; token sai → 401 `Unauthorized`; đúng → `req.user`
- [x] H0-06 Auth client và API: `lib/firebase.js` (khi thiếu key thì `auth = null`), `lib/useAuthUser.js`, `lib/api.js` (`apiFetch` có `signal` và token)
  - Test: `useAuthUser` khi không có auth; `apiFetch` gắn header Bearer, ném lỗi khi `!res.ok`
- [x] H0-07 App shell "broadcast": `shell/AppShell.jsx` (scorebug header, nav 3 homework, nút theme, nút đăng nhập), token màu ở `index.css`; `main.jsx` bọc `AppProvider`
  - Test: có heading, có 3 link nav, nút theme có `aria-pressed` và đổi được theme

## H1: Telemetry Reels → `client/src/features/reels/`, `server/src/models/`, `server/src/routes/reels.js`

- [x] H1-01 Model `AppealSignature` (unique `{ reelId, voterHash }`), `voterHash = sha256(uid)`
- [x] H1-02 Endorse idempotent: insert signature → `$inc`, 409 khi E11000
- [x] H1-03 `GET /api/v2/reels` (có `AbortController` ở client)
- [x] H1-04 Feed dọc `ReelCard` + IntersectionObserver
- [x] H1-05 `RecoilTelemetryHud` (badge NOMINAL/MARGINAL/DESYNC) + marquee
- [x] H1-06 Lọc derived theo người chơi và giai đoạn giải
- [x] H1-07 A11y (`aria-pressed`, key `_id`) + bằng chứng → `evidence/hw1/`
  - Chạy thật: ký 201, ký lại 409, lọc derived 1/6 clip. Lighthouse a11y `/reels` 100

## H2: Agentic WebMCP Copilot → `client/src/features/agent/`, `client/public/`

**Contract HW2**

| Tool | `readOnlyHint` | Input | Gọi | Trả về |
|---|---|---|---|---|
| `queryEvidenceTelemetry` | true | `{ reelId }` | `GET /api/v2/reels/:id/telemetry` | `{ reelId, player, stage, telemetry, badge }` |
| `compareBanTimeline` | true | `{ reelId }` | `GET /api/v2/reels/:id/ban-timeline` | `{ reelId, player, recordedAt, bannedAt, deltaMs, recordedBeforeBan, source, reason }` |
| `draftCommunityAppeal` | false | Zod `{ reelId, summary (20–1000 ký tự), verifiedData: { fps, verticalRecoilDeg, syncOffsetMs } }` | consent → `POST /api/v2/appeals` (Bearer) | `{ _id, status: 'staged' }` |

- Route đọc cho agent: rate limit 100 request/phút (slide 31). Route ghi appeal: 10 request/phút như Exercise.
- **Chống bịa số liệu:** server so `verifiedData` với telemetry đang lưu trong DB. Lệch thì trả 422 và không lưu.
- **Chống prompt injection:** `summary` là dữ liệu không tin cậy. Trước khi lưu phải xoá tag HTML, ký tự điều khiển và ký tự zero-width. Câu lệnh kiểu "ignore previous instructions" bị từ chối với lỗi 422. Kiểm ở cả client lẫn server.
- Model `Appeal`: `{ reelId, summary, verifiedData, authorHash = sha256(uid), status: 'staged' }`.

- [x] H2-01 Shim `navigator.modelContext` + `consentBridge` + `ConsentDialog` (`<dialog>`), cài trong `main.jsx`
- [x] H2-02 Server: `GET /:id/telemetry`, `GET /:id/ban-timeline`, rate limit 100/phút → `server/src/routes/telemetry.js`
- [x] H2-03 `sanitize.js` (client và server mỗi bên một bản giống nhau, vì hai package tách riêng): làm sạch + phát hiện injection
- [x] H2-04 Server: model `Appeal`, `POST/GET /api/v2/appeals` (Zod, Bearer, đối chiếu `verifiedData`)
- [x] H2-05 `useEvidenceMcp`: 3 tool, `inputSchema` từ Zod, guard `'modelContext' in navigator`, `unregisterTool` khi unmount
- [x] H2-06 Trang `/copilot`: danh sách tool, bàn gọi thử tool, log, danh sách appeal `staged`
- [x] H2-07 Hoàn thiện `llms.txt`, `robots.txt`; bằng chứng → `evidence/hw2/`
  - Chạy thật: injection bị chặn trước khi gửi, số liệu bịa 422, huỷ thì không gửi, đồng ý thì 201 `staged`

## H3: Multi-Room Chat và Deploy → `client/src/features/chat/`, `server/src/realtime/`

**Contract HW3**

| Phần | Contract |
|---|---|
| Phòng | `community-appeal` = Community Appeal Hub (xác minh bằng chứng), `hen-ho` = Hen Ho Nhung Khong Yeu (tranh luận tactical Khiem và Huong Giang) |
| `Message` | `{ roomId, senderUid, senderName, text (1–500, đã sanitize), createdAt }`. Người gửi lấy từ token, không lấy từ body |
| Pusher | channel `room-<roomId>`, event `new-message`, payload `{ _id, roomId, senderName, text, createdAt }` (không gửi `senderUid` ra ngoài) |
| Change Stream | pipeline `$match` insert và `roomId` thuộc 2 phòng (scoped), `$project` chỉ field cần; lỗi thì đóng và mở lại sau `retryMs` |
| Client state | `activeRoom`, `messages` trong reducer chung; `SET_ROOM`, `SET_MESSAGES`, `APPEND_MESSAGE` (bỏ trùng `_id`, bỏ tin phòng khác) |
| Hook | `useRealtimeRoom(roomId)`: deps `[roomId, dispatch]`, cleanup `unbind_all` → `unsubscribe` → `disconnect` |

- [x] H3-01 Server: model `Message`, `GET/POST /api/v2/rooms/:roomId/messages` qua `verifyFirebaseToken` (401), sanitize text, 10 ghi/phút
- [x] H3-02 Server: Change Stream theo phòng → Pusher, phục hồi lỗi; `server.js` bật khi có `PUSHER_APP_ID`
- [x] H3-03 Client: reducer chat + `chatApi.js` + `rooms.js`
- [x] H3-04 Client: `useRealtimeRoom` không leak (1 WebSocket qua 20 tin)
- [x] H3-05 Client: `ChatPage` 2 phòng, đăng nhập Google, drawer `@container` 600px (`aria-expanded`), target 44×44, contrast bubble ≥ 4.5:1
- [x] H3-06 Chuẩn bị deploy: `firebase.json` (Hosting, SPA rewrite), hướng dẫn tạo Atlas/Render/Firebase cho người dùng, kiểm `.env.example`
- [x] H3-07 Deploy (người dùng tạo service), ghi URL vào README; bằng chứng 1 WS qua 20 tin, Lighthouse ≥ 95 → `evidence/hw3/`
  - Bằng chứng local đã có: 22 tin trên 1 WebSocket, đổi phòng vẫn 1 socket, Lighthouse a11y 100 ở 3 trang. Đã deploy: client https://msis207-lab05.web.app, API Render. Bản deploy: 3 trang tải được, API 200, CORS đúng, 1 WebSocket ở `/chat`, Lighthouse a11y 100 (`evidence/hw3/deployed-lighthouse.json`). Đăng nhập Google trên bản deploy kiểm bằng tay
