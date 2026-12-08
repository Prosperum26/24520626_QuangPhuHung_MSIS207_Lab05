# Homework Lab 05: #JusticeForHimassTanVuu

Một ứng dụng full-stack chung cho cả 3 homework (React 19 + Express 5 + Mongoose 8 + Pusher + Firebase v10 + WebMCP). Ba homework dùng chung state (`AppProvider`), Firebase, Pusher và database, nên được gộp vào một app và deploy một lần.

**Thầy chấm homework nào thì xem đúng dòng của homework đó trong bảng dưới.** Mỗi homework có folder code riêng, route riêng, thư mục bằng chứng riêng và nhóm task riêng trong [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).

## 1. Bản đồ homework

| Homework | Đề (slide) | Route trên app | Code client | Code server | Bằng chứng | Task ID |
|---|---|---|---|---|---|---|
| **HW1**: Telemetry Reels Platform (20%) | Slide 19, code contract slide 30 | `/reels` | [client/src/features/reels/](client/src/features/reels/) | `server/src/models/EvidenceReel.js`, `server/src/models/AppealSignature.js`, `server/src/routes/reels.js` | [evidence/hw1/](evidence/hw1/) | `H1-xx` |
| **HW2**: Agentic WebMCP Copilot (20%) | Slide 20, code contract slide 31 | `/copilot` (tool WebMCP đăng ký toàn app) | [client/src/features/agent/](client/src/features/agent/) | `server/src/routes/telemetry.js` | [evidence/hw2/](evidence/hw2/), [client/public/llms.txt](client/public/llms.txt), [client/public/robots.txt](client/public/robots.txt) | `H2-xx` |
| **HW3**: Multi-Room Chat và Deploy (20%) | Slide 21, code contract slide 32 | `/chat` | [client/src/features/chat/](client/src/features/chat/) | `server/src/models/Message.js`, `server/src/routes/chat.js`, `server/src/middleware/verifyFirebaseToken.js`, `server/src/realtime/` | [evidence/hw3/](evidence/hw3/) | `H3-xx` |

Phần dùng chung (không thuộc riêng homework nào):

| Phần | Vị trí | Dùng bởi |
|---|---|---|
| Split Context + pure reducer (H0-02) | [client/src/context/](client/src/context/) (`AppProvider.jsx`, `appReducer.js`) | HW1, HW2, HW3 |
| Firebase modular, `useAuthUser`, `apiFetch` (H0-06) | [client/src/lib/](client/src/lib/) (`firebase.js`, `useAuthUser.js`, `api.js`) | HW1, HW2, HW3 |
| App shell "broadcast": scorebug, nav, theme, đăng nhập (H0-07) | [client/src/shell/](client/src/shell/) | HW1, HW2, HW3 |
| Kết nối DB (H0-03) | [server/src/db.js](server/src/db.js), helper test [server/src/test/memoryDb.js](server/src/test/memoryDb.js) | HW1, HW2, HW3 |
| Model `EvidenceReel` + dữ liệu case mô phỏng + seed (H0-04) | [server/src/models/EvidenceReel.js](server/src/models/EvidenceReel.js), [server/src/data/caseTimeline.js](server/src/data/caseTimeline.js), [server/src/seed.js](server/src/seed.js) | HW1, HW2 |
| Firebase Admin + `verifyFirebaseToken` 401 (H0-05) | [server/src/firebaseAdmin.js](server/src/firebaseAdmin.js), [server/src/middleware/verifyFirebaseToken.js](server/src/middleware/verifyFirebaseToken.js) | HW1, HW2, HW3 |
| Pusher server | `server/src/realtime/pusher.js` | HW3 |

> Đường dẫn file trong bảng là kế hoạch; file nào chưa có nghĩa là task đó chưa làm. Trạng thái thật nằm ở [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).

## 2. Yêu cầu của từng homework nằm ở đâu

### HW1: Telemetry Reels

Trạng thái: code và test xong (H1-01 đến H1-06); còn chụp bằng chứng chạy thật (H1-07).

| Yêu cầu của đề | Nơi thực hiện | Test |
|---|---|---|
| Feed dọc `100dvh`, scroll-snap, IntersectionObserver, `video.play().catch()` | [ReelCard.jsx](client/src/features/reels/ReelCard.jsx), [Reels.module.css](client/src/features/reels/Reels.module.css) | `ReelCard.test.jsx` |
| Recoil Telemetry HUD (badge NOMINAL ≥ 59.4, MARGINAL ≥ 55, DESYNC < 55) + marquee `@keyframes`, `prefers-reduced-motion` | [RecoilTelemetryHud.jsx](client/src/features/reels/RecoilTelemetryHud.jsx), ticker trong `ReelCard.jsx` | `RecoilTelemetryHud.test.jsx` |
| Lọc derived theo người chơi (Himass/TanVuu) và giai đoạn giải, `AbortController` | [ReelsPage.jsx](client/src/features/reels/ReelsPage.jsx), `SET_REEL_FILTER` trong [appReducer.js](client/src/context/appReducer.js), [reelsApi.js](client/src/features/reels/reelsApi.js) | `ReelsPage.test.jsx`, `appReducer.test.js` |
| `AppealSignature` unique `{ reelId, voterHash }`, `voterHash = sha256(uid)` (quyết định D1 trong WBS) | [AppealSignature.js](server/src/models/AppealSignature.js) | `AppealSignature.test.js` |
| `POST /api/v2/reels/:id/signatures` (alias `PATCH /:id/endorse`): insert chữ ký → `$inc`, 409 khi E11000, 401 khi thiếu token | [routes/reels.js](server/src/routes/reels.js) | `reelsEndorse.test.js` (có test 8 request đồng thời) |
| `GET /api/v2/reels` mới nhất trước | [routes/reels.js](server/src/routes/reels.js) | `reelsList.test.js` |
| A11y: `<button>` + `aria-pressed` (ký, phát, lọc), key `_id`, thông báo `role="status"`, target ≥ 44px | `ReelsPage.jsx`, `ReelCard.jsx` | `ReelsPage.test.jsx` |

### HW2: Agentic WebMCP Copilot

| Yêu cầu của đề | Nơi thực hiện |
|---|---|
| 3 tool `queryEvidenceTelemetry`, `compareBanTimeline` (read-only), `draftCommunityAppeal` (mutation, validate Zod) | `features/agent/webmcpRegistry.js` |
| Đăng ký trong `useEffect`, `unregisterTool()` khi unmount, guard `'modelContext' in navigator` | `features/agent/useEvidenceMcp.js` |
| Consent gate `requestUserInteraction()` trước mọi mutation | `features/agent/webmcpRegistry.js` |
| `llms.txt`, `robots.txt`, chống prompt injection từ chat | `client/public/`, `features/agent/sanitize.js` |

### HW3: Multi-Room Chat và Deploy

| Yêu cầu của đề | Nơi thực hiện |
|---|---|
| Hai phòng: Community Appeal Hub, Hen Ho Nhung Khong Yeu | `features/chat/ChatPage.jsx` |
| Hook Pusher không leak, deps `[roomId, dispatch]`, đúng 1 WebSocket qua 20 tin | `features/chat/useRealtimeRoom.js` |
| Change Streams theo phòng → Pusher, có phục hồi lỗi | `server/src/realtime/changeStreams.js` |
| Firebase v10 Google OAuth + `verifyFirebaseToken` trả 401 | `client/src/lib/firebase.js`, `server/src/middleware/verifyFirebaseToken.js` |
| Drawer `@container` 600px, `aria-expanded`, 44×44px, contrast 4.5:1, Lighthouse ≥ 95 | `features/chat/ChatWorkspace.module.css` |
| Deploy full-stack | URL ghi ở mục 4 |

## 3. Chạy

Cần Node 22 trở lên và một MongoDB replica set (Change Streams không chạy trên standalone).

```bash
# Ở gốc Lab05: MongoDB replica set một node
docker compose up -d

cd Homework_Lab05
cp .env.example .env        # điền khóa Pusher và Firebase

cd server && npm install && npm run seed && npm run dev   # http://localhost:3001
cd ../client && npm install && npm run dev # http://localhost:5173
```

Kiểm chứng: `npm test` và `npm run lint` ở `client/`, `npm test` ở `server/`.

## 4. Deploy

| Thành phần | URL |
|---|---|
| Client | (điền sau khi deploy) |
| API | (điền sau khi deploy) |
