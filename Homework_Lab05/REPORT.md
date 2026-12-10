# Báo cáo Homework Lab 05

Sinh viên: Quang Phu Hung (24520626) · MSIS207 · UIT-S3T
Chủ đề: #JusticeForHimassTanVuu, một app React + Express cho cả ba homework.

## Link

| Thành phần | URL |
|---|---|
| Client (Firebase Hosting) | https://msis207-lab05.web.app |
| API (Render) | https://two4520626-quangphuhung-msis207-lab05.onrender.com |
| Mã nguồn | https://github.com/Prosperum26/24520626_QuangPhuHung_MSIS207_Lab05 (thư mục `Homework_Lab05`) |
| Database | MongoDB Atlas M0 (không công khai) |

Trang theo homework: [/reels](https://msis207-lab05.web.app/reels) (HW1), [/copilot](https://msis207-lab05.web.app/copilot) (HW2), [/chat](https://msis207-lab05.web.app/chat) (HW3). API gói free của Render ngủ khi không có người dùng, nên request đầu tiên có thể mất 30–60 giây.

## Kết quả

### HW1: Telemetry Reels (20%)
- Feed dọc scroll-snap, phát clip bằng IntersectionObserver, HUD telemetry có badge NOMINAL / MARGINAL / DESYNC, lọc theo người chơi và giai đoạn giải.
- Ký xác nhận clip: `AppealSignature` unique `{reelId, voterHash}`. Ký lần đầu trả 201, ký lại trả 409. Test 8 request đồng thời chỉ ghi đúng 1 chữ ký.
- Bằng chứng: [evidence/hw1/](evidence/hw1/).

### HW2: Agentic WebMCP Copilot (20%)
- 3 tool đăng ký qua `navigator.modelContext`: `queryEvidenceTelemetry` và `compareBanTimeline` (chỉ đọc), `draftCommunityAppeal` (ghi, phải qua hộp xác nhận của người dùng).
- Chặn prompt injection ở cả client và server, và server so số liệu agent gửi với DB (lệch thì 422). Route đọc giới hạn 100 request/phút. Có `llms.txt` và `robots.txt`.
- Bằng chứng: [evidence/hw2/](evidence/hw2/).

### HW3: Multi-Room Chat và Deploy (20%)
- Hai phòng, tin lưu vào MongoDB, Change Stream đẩy sang Pusher, client nhận realtime. Cả 22 tin đi qua đúng 1 WebSocket, đổi phòng vẫn chỉ còn 1 socket.
- Gửi tin cần Firebase ID token (thiếu hoặc sai thì 401). Drawer `@container` ở 600px, chạy ổn trên màn hình 390px.
- Deploy đủ 3 lớp: Atlas, Render, Firebase Hosting. CORS chỉ nhận origin của client (đã kiểm bằng `curl`).
- Bằng chứng: [evidence/hw3/](evidence/hw3/).

## Kiểm chứng

| Hạng mục | Kết quả |
|---|---|
| Test server / client | 79 / 123 test pass |
| Lighthouse bản deploy, Accessibility | 100 ở cả `/chat`, `/reels`, `/copilot` |
| Lighthouse bản deploy, Performance | `/chat` 92, `/reels` 88, `/copilot` 98 |
| Bản deploy | Cả 3 trang tải được, API trả 200, console không lỗi, `/chat` mở 1 WebSocket |

Chưa đạt hoặc chưa kiểm: Performance của `/reels` và `/chat` dưới 95. Đăng nhập Google và gửi tin trên bản deploy mới kiểm bằng tay, chưa có bằng chứng tự động. `/chat` và `/copilot` có SEO thấp là do `robots.txt` cố ý chặn.

## Lỗi phát hiện khi chạy thật (đã sửa)

| Lỗi | Commit |
|---|---|
| Tin chat đến sai thứ tự do Change Stream gọi Pusher song song. Đã đẩy tuần tự, có test | `a3385df` |
| `role="log"` trên `<ol>` làm Lighthouse Accessibility chỉ 95. Chuyển sang `div` bọc ngoài, lên 100 | `467fe3d` |
| Feed reel cao bằng cả màn hình nhưng nằm dưới header, nên đáy clip bị khuất | `00e0485` |

## Ghi chú
- `@webmcp/runtime` ở slide 31 không có trên npm, nên `navigator.modelContext` là shim tự viết ([modelContextShim.js](client/src/features/agent/modelContextShim.js)).
- `npm audit` báo 2 lỗ hổng critical ở driver `mongodb` (muốn sửa phải nâng Mongoose 8 lên 9, bản major) và 1 lỗ hổng high ở `websocket-driver`. Chưa xử lý.
- Bảng yêu cầu → file → test của từng homework nằm ở [README.md](README.md).
