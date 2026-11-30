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
| **Ex 2.1** | WebSocket không leak, Firebase v10 | Sprint 3 | `/ex2` | [client/src/ex2-realtime/](client/src/ex2-realtime/) (`useRealtimeRoom.js`, `firebase.js`) | Không có | `E2-xx` |
| **Ex 2.2** | Change Streams, token-verified API | Sprint 3 | `/ex2` | [client/src/ex2-realtime/](client/src/ex2-realtime/) | `server/src/models/Message.js`, `server/src/realtime/changeStream.js`, `server/src/middleware/verifyFirebaseToken.js` | `E2-xx` |
| **Ex 3.1** | WebMCP `registerTool` read-only | Sprint 3 | `/ex3` | [client/src/ex3-webmcp/](client/src/ex3-webmcp/) (`useEvidenceMcp.js`) | Không có | `E3-xx` |
| **Ex 3.2** | Consent gate, `llms.txt` | Sprint 3 | `/ex3` | [client/src/ex3-webmcp/](client/src/ex3-webmcp/) (`sendSupportMessage.js`), `client/public/llms.txt` | Không có | `E3-xx` |

> Trạng thái: **Ex 0 và Ex 1 đã xong**; Ex 2 và Ex 3 chưa làm (tên file ở hai dòng đó là kế hoạch). Trạng thái từng task: [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md). Bằng chứng lưu ở [evidence/](evidence/), tên file bắt đầu bằng `ex0-`, `ex1-`, `ex2-`, `ex3-`.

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

## 4. Chạy

```bash
# MongoDB: dùng container mongo:8.0 có sẵn (database lab05_exercise). Máy khác thì:
#   docker run -d --name msis207-lab04-mongo -p 27017:27017 mongo:8.0
docker start msis207-lab04-mongo
cp .env.example .env          # trong Exercise_Lab05/

cd server && npm install && npm run seed && npm run dev   # http://localhost:3001
cd ../client && npm install && npm run dev                # http://localhost:5173
```

Kiểm chứng: `npm test` và `npm run lint` ở `client/`, `npm test` ở `server/` (test server dùng `mongodb-memory-server`, không cần Docker).

### Video mẫu (Ex 1)

4 clip trong [client/public/reels/](client/public/reels/) là video giả lập (màu nền + test pattern + tên clip), dọc 360×640, 4 giây, khoảng 90 KB mỗi file. Tạo bằng ffmpeg:

```bash
ffmpeg -f lavfi -i "color=c=0x1b2a4a:s=360x640:r=30:d=4" -f lavfi -i "testsrc2=s=360x200:r=30:d=4" \
  -filter_complex "[0][1]overlay=0:220,drawtext=fontfile='C\:/Windows/Fonts/arialbd.ttf':text='Himass M416 Erangel':fontcolor=white:fontsize=26:x=(w-text_w)/2:y=120" \
  -c:v libx264 -pix_fmt yuv420p -profile:v baseline -crf 30 -movflags +faststart -an clip-1.mp4
```
