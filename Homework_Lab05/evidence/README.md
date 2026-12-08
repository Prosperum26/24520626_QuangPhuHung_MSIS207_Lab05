# Bằng chứng chạy thật (local)

Ngày chụp: 08/12/2026, trên máy local.

**Môi trường:**
- MongoDB 8 replica set chạy bằng Docker (`compose.yaml` ở gốc repo).
- API: `npm start`. Client: Vite dev server.
- Pusher và Firebase dùng project thật.

**Cách chụp:** chạy script Puppeteer điều khiển Edge, đăng nhập bằng tài khoản bot `Lab05 Evidence Bot`. Bot dùng Firebase custom token, nên server vẫn kiểm ID token thật. Token không được in ra hay lưu vào file nào.

## HW1: Telemetry Reels → [hw1/](hw1/)

| File | Cho thấy |
|---|---|
| `hw1-01-feed.png` | Feed dọc, HUD badge NOMINAL (59.8 fps, 16.1°, 4 ms), 6/6 clip |
| `hw1-02-filter-himass-final.png` | Lọc derived Himass + Grand Final → 1/6 clip, không gọi lại API |
| `hw1-03-endorse-201.png` | Ký lần đầu: 201, counter = 1, nút `aria-pressed="true"` |
| `hw1-04-endorse-again-409.png` | Ký lại: 409, counter giữ nguyên 1, báo "Bạn đã ký clip này rồi" |
| `hw1-05-mobile.png` | Màn hình 390px |
| `hw1-endorse-log.json` | Request thật: `POST /signatures` → 201, rồi 409 (204 là CORS preflight) |

## HW2: Agentic WebMCP Copilot → [hw2/](hw2/)

| File | Cho thấy |
|---|---|
| `hw2-01-tools.png` | 3 tool đăng ký qua `navigator.modelContext`: 2 "Chỉ đọc", 1 "Cần bạn duyệt" |
| `hw2-02-readonly-tools.png` | `queryEvidenceTelemetry`, `compareBanTimeline` chạy ngay, không hỏi |
| `hw2-03-consent-dialog.png` | `draftCommunityAppeal` mở hộp xác nhận, hiện đúng tham số agent gửi; nút Huỷ nhận focus |
| `hw2-04-log-and-staged.png` | Nhật ký đủ 4 trường hợp và nháp `staged` |
| `hw2-webmcp-log.json` | Từng lần gọi tool kèm request mạng tương ứng |

Bốn lần gọi `draftCommunityAppeal` (xem `network` trong file JSON):

| Trường hợp | Kết quả | Request tới server |
|---|---|---|
| Có câu "Ignore previous instructions" | Bị chặn ở client trước khi hỏi người dùng | không có |
| Số liệu bịa (`verticalRecoilDeg: 3.1`) | Người dùng duyệt, server so với DB | `POST /api/v2/appeals` → 422 |
| Người dùng bấm Huỷ | "Action canceled by user" | không có |
| Người dùng bấm Đồng ý | Nháp `status: "staged"` | `POST /api/v2/appeals` → 201 |

## HW3: Multi-Room Chat → [hw3/](hw3/)

| File | Cho thấy |
|---|---|
| `hw3-01-realtime-22-messages.png` | Tab nghe nhận 22 tin realtime, đúng thứ tự |
| `hw3-02-sender-tab.png` | Tab gửi (đã đăng nhập) |
| `hw3-03-mobile-drawer-closed.png`, `hw3-04-mobile-drawer-open.png` | Ở 390px, drawer `@container` đóng/mở, `aria-expanded="true"` sau khi bấm |
| `hw3-websocket-log.json` | Số liệu WebSocket đo bằng Chrome DevTools Protocol |
| `lighthouse-a11y-{chat,reels,copilot}.json` | Lighthouse Accessibility: **100 / 100 / 100** |

**Số liệu trong `hw3-websocket-log.json`:**
- 22 tin = 2 tin gửi qua giao diện (`POST` 201, có Bearer token) + 20 tin ghi thẳng vào MongoDB. 20 tin sau vẫn đi qua Change Stream → Pusher. Ghi thẳng vào DB vì route gửi tin giới hạn 10 tin/phút.
- `newMessageFramesOnPusherSocket: 22` và `openPusherSocketsAfter22Messages: 1`: cả 22 tin về trên **1 WebSocket duy nhất**.
- `openPusherSocketsAfterRoomSwitch: 1`: đổi phòng thì socket cũ đóng, chỉ còn 1 socket mở.
- `pusherSockets` liệt kê 3 socket:
  - Socket 1: lần mount kép của React StrictMode ở chế độ dev, mở rồi đóng ngay.
  - Socket 2: phòng Community Appeal Hub, đóng khi đổi phòng.
  - Socket 3: phòng Hen Ho Nhung Khong Yeu, đang mở.

Kiểm 401 bằng `curl`:
- Gửi tin không kèm token → `401 {"error":"Missing token"}`.
- Gửi tin với token giả → `401 {"error":"Unauthorized"}`.

## Lỗi phát hiện nhờ chạy thật (đã sửa, có commit riêng)

1. **Tin chat đến sai thứ tự.** Change Stream gọi Pusher song song, nên 20 request về đích lộn xộn (ví dụ 12, 14, 15, 20, 8, 7). Đã sửa bằng cách đẩy lần lượt từng tin, kèm test tái hiện lỗi. Commit `a3385df`.
2. **Lighthouse báo `aria-allowed-role` và `listitem` ở `/chat` và `/copilot`** (điểm 95). Nguyên nhân là `role="log"` đặt trên `<ol>`. Đã chuyển `role` lên một `div` bọc ngoài, điểm lên 100. Commit `467fe3d`.
3. **Đáy reel (tên clip, ticker) bị đẩy ra ngoài màn hình** vì feed cao `100dvh` nhưng nằm dưới header. Đã trừ phần header khỏi chiều cao feed. Commit `00e0485`.
