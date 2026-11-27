# WBS — Exercise Lab 05

> Khung task, sẽ chi tiết hóa trước khi làm từng exercise. Task ID theo exercise (`E0`–`E3`); cột sprint cho biết task thuộc sprint nào trên lớp. Bản đồ folder: [README.md](README.md).

## Exercise 0 (Sprint 1) → `client/src/ex0-split-context/`

- [ ] E0-01 `appReducer` thuần + test (Ex 0.1)
- [ ] E0-02 `AppProvider` tách `AppStateContext` / `AppDispatchContext`, sync `dataset.theme` (Ex 0.1)
- [ ] E0-03 `ThemeToggle` chỉ dùng dispatch, sửa logic toggle (Ex 0.1)
- [ ] E0-04 `EvidenceGrid` derived filter + pagination, `key={_id}` (Ex 0.2)
- [ ] E0-05 Layout responsive `100dvh`, `@container`, 44×44px (Ex 0.2)
- [ ] E0-06 Sprint 1: bằng chứng Profiler `ThemeToggle` không render khi chuyển trang → `evidence/ex0-*`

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
