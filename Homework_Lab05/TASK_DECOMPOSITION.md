# WBS — Homework Lab 05

> Một app chung, task chia theo homework. Mỗi task ghi rõ folder để thầy đối chiếu với [README.md](README.md).

## H0: Nền dùng chung → `client/src/context/`, `client/src/lib/`, `server/src/`

- [x] H0-01 Scaffold client/server, smoke test
- [ ] H0-02 `AppProvider` + `appReducer` (Split Context)
- [ ] H0-03 `db.js` kết nối Mongoose, test với `mongodb-memory-server` replica set
- [ ] H0-04 Seed dữ liệu case (timeline ban 23/09/2026, telemetry)

## H1: Telemetry Reels → `client/src/features/reels/`, `server/src/models/`, `server/src/routes/reels.js`

- [ ] H1-01 Model `EvidenceReel`, `AppealSignature` (unique `{ reelId, voterHash }`)
- [ ] H1-02 Endorse idempotent: insert signature → `$inc`, 409 khi E11000
- [ ] H1-03 `GET /api/v2/reels` (có `AbortController` ở client)
- [ ] H1-04 Feed dọc `ReelCard` + IntersectionObserver
- [ ] H1-05 `RecoilTelemetryHud` (badge NOMINAL/MARGINAL/DESYNC) + marquee
- [ ] H1-06 Lọc derived theo người chơi và giai đoạn giải
- [ ] H1-07 A11y (`aria-pressed`, key `_id`) + bằng chứng → `evidence/hw1/`

## H2: Agentic WebMCP Copilot → `client/src/features/agent/`, `client/public/`

- [ ] H2-01 Shim/mock `navigator.modelContext` cho test và demo
- [ ] H2-02 `queryEvidenceTelemetry`, `compareBanTimeline` (read-only)
- [ ] H2-03 `draftCommunityAppeal` + Zod + consent gate
- [ ] H2-04 `useEvidenceMcp` đăng ký/hủy đăng ký, guard feature
- [ ] H2-05 Sanitize input từ chat, ranh giới prompt-injection
- [ ] H2-06 Hoàn thiện `llms.txt`, `robots.txt`; bằng chứng → `evidence/hw2/`

## H3: Multi-Room Chat và Deploy → `client/src/features/chat/`, `server/src/realtime/`, `server/src/middleware/`

- [ ] H3-01 Model `Message`, route chat qua `verifyFirebaseToken` (401)
- [ ] H3-02 Change Streams theo phòng → Pusher, phục hồi lỗi
- [ ] H3-03 Firebase v10 Google sign-in
- [ ] H3-04 `useRealtimeRoom` + 2 phòng
- [ ] H3-05 Drawer `@container` 600px, WCAG 2.2 AA, Lighthouse ≥ 95
- [ ] H3-06 Deploy full-stack, ghi URL vào README; bằng chứng 1 WS qua 20 tin → `evidence/hw3/`
