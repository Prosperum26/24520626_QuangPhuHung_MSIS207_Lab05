# Exercise Lab 05

Một app (client + server) chứa 4 exercise. Mỗi exercise có folder client riêng và route riêng; phần server của Ex 1.2 và Ex 2.2 nằm chung trong `server/` vì cùng dùng MongoDB.

**Thầy chấm exercise nào thì xem đúng dòng của exercise đó trong bảng dưới.**

## 1. Bản đồ exercise

| Exercise | Nội dung | Sprint | Route | Code client | Code server | Task ID |
|---|---|---|---|---|---|---|
| **Ex 0.1** | Pure `useReducer` + Split Context | Sprint 1 | `/ex0` | [client/src/ex0-split-context/](client/src/ex0-split-context/) (`appReducer.js`, `AppProvider.jsx`, `ThemeToggle.jsx`, `Ex0Page.jsx`) | Không có | `E0-xx` |
| **Ex 0.2** | Zero-effect pagination, `@container` | Sprint 1 | `/ex0` | [client/src/ex0-split-context/](client/src/ex0-split-context/) (`EvidenceGrid.jsx`, `EvidenceCard.jsx`, `FilterBar.jsx`) | Không có | `E0-xx` |
| **Ex 1.1** | 60fps reels, IntersectionObserver | Sprint 2 | `/ex1` | [client/src/ex1-reels/](client/src/ex1-reels/) (`ReelCard.jsx`, `Reels.module.css`) | Không có | `E1-xx` |
| **Ex 1.2** | Express 5, Mongoose 8 `$inc` | Sprint 2 | `/ex1` | [client/src/ex1-reels/](client/src/ex1-reels/) (nút endorse) | `server/src/models/EvidenceReel.js`, `server/src/routes/reels.js` | `E1-xx` |
| **Ex 2.1** | WebSocket không leak, Firebase v10 | Sprint 3 | `/ex2` | [client/src/ex2-realtime/](client/src/ex2-realtime/) (`useRealtimeRoom.js`, `firebase.js`) | Không có | `E2-xx` |
| **Ex 2.2** | Change Streams, token-verified API | Sprint 3 | `/ex2` | [client/src/ex2-realtime/](client/src/ex2-realtime/) | `server/src/models/Message.js`, `server/src/realtime/changeStream.js`, `server/src/middleware/verifyFirebaseToken.js` | `E2-xx` |
| **Ex 3.1** | WebMCP `registerTool` read-only | Sprint 3 | `/ex3` | [client/src/ex3-webmcp/](client/src/ex3-webmcp/) (`useEvidenceMcp.js`) | Không có | `E3-xx` |
| **Ex 3.2** | Consent gate, `llms.txt` | Sprint 3 | `/ex3` | [client/src/ex3-webmcp/](client/src/ex3-webmcp/) (`sendSupportMessage.js`), `client/public/llms.txt` | Không có | `E3-xx` |

> Tên file trong bảng là kế hoạch; file nào chưa có nghĩa là task đó chưa làm. Trạng thái thật nằm ở [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md). Bằng chứng (Profiler, Network → WS, stress test) lưu ở [evidence/](evidence/), tên file bắt đầu bằng `ex0-`, `ex1-`, `ex2-`, `ex3-`.

## 2. Sprint ghép exercise nào

| Sprint | Ghép | Deliverable |
|---|---|---|
| Sprint 1 | Ex 0.1 + 0.2 | Evidence Dashboard Shell; Profiler chứng minh `ThemeToggle` không render khi chuyển trang |
| Sprint 2 | Ex 1.1 + 1.2 | Reels nối với `PATCH /api/v2/reels/:id/endorse`; stress test click đồng thời |
| Sprint 3 | Ex 2.1 + 2.2 + 3.1 + 3.2 | Chat real-time + tool `sendSupportMessage`; đúng 1 WebSocket qua 10 tin |

## 3. Chạy

```bash
docker compose up -d          # ở gốc Lab05: MongoDB replica set
cp .env.example .env          # trong Exercise_Lab05/

cd server && npm install && npm run dev    # http://localhost:3001
cd ../client && npm install && npm run dev # http://localhost:5173
```

Kiểm chứng: `npm test` và `npm run lint` ở `client/`, `npm test` ở `server/`.
