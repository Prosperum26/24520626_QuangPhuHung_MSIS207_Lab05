# WBS — Exercise Lab 05

> Khung task, sẽ chi tiết hóa trước khi làm từng sprint. Code mỗi sprint nằm trong một folder của `client/src/`.

## Chạy

```bash
docker compose up -d          # ở gốc Lab05
cp .env.example .env          # trong Exercise_Lab05/
cd server && npm install && npm run dev   # http://localhost:3001
cd ../client && npm install && npm run dev # http://localhost:5173
```

## Sprint 1: Split Context và Derived Pagination (Ex 0.1, 0.2) → `client/src/sprint1-split-context/`

- [ ] S1-01 `appReducer` thuần + test
- [ ] S1-02 `AppProvider` tách `AppStateContext` / `AppDispatchContext`, sync `dataset.theme`
- [ ] S1-03 `ThemeToggle` (chỉ dùng dispatch), sửa logic toggle
- [ ] S1-04 `EvidenceGrid` derived filter + pagination, `key={_id}`
- [ ] S1-05 Layout responsive (`100dvh`, `@container`, 44×44px)
- [ ] S1-06 Bằng chứng Profiler: `ThemeToggle` không render khi chuyển trang (≥ 2 commit)

## Sprint 2: 60fps Reels và Atomic `$inc` (Ex 1.1, 1.2) → `client/src/sprint2-reels/`, `server/src/`

- [ ] S2-01 Model `EvidenceReel` (Mongoose 8, `endorsements` Number)
- [ ] S2-02 `PATCH /api/v2/reels/:id/endorse` dùng `$inc`, 404 khi không có
- [ ] S2-03 `ReelCard` IntersectionObserver, `play().catch()`, cleanup
- [ ] S2-04 `Reels.module.css` scroll-snap, `object-fit: cover`, marquee, reduced-motion
- [ ] S2-05 Nối nút endorse với API
- [ ] S2-06 Stress test click đồng thời, bằng chứng auto-pause

## Sprint 3: Real-time và WebMCP (Ex 2.1, 2.2, 3.1, 3.2) → `client/src/sprint3-realtime-agentic/`, `server/src/realtime/`

- [ ] S3-01 Model `Message` + Change Stream → Pusher (chốt tên event)
- [ ] S3-02 `useRealtimeRoom` deps `[roomId, dispatch]`, teardown đủ
- [ ] S3-03 Firebase v10 modular client + `verifyFirebaseToken`
- [ ] S3-04 `useEvidenceMcp` tool read-only `searchEvidenceClips`
- [ ] S3-05 Tool `sendSupportMessage` có consent gate
- [ ] S3-06 Bằng chứng: 1 WebSocket qua 10 tin, `aria-live="polite"`
