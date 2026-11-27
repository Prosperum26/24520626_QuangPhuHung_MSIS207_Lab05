# AI Failure Audit — Lab 05

> Chiếm 15% điểm. **Nội dung do bạn viết từ lỗi thật bạn đã gặp.** AI chỉ chỉnh câu chữ và định dạng, không bịa prompt, bằng chứng, commit hash hay kết quả DevTools.
> Trạng thái: chưa có mục nào.

## 1. Cách điền mỗi mục (slide 18 và 29)

| Phần | Nội dung |
|---|---|
| Failure prompt | Câu lệnh đã đưa cho AI (nguyên văn từ `docs/prompt_logs/`) |
| Output sai | Đoạn mã hoặc khẳng định AI đưa ra |
| Root cause | Vì sao sai: API cũ, thiếu deps, race condition, package không tồn tại... |
| Bằng chứng | Ảnh DevTools, log test, `git diff`, file trong `evidence/` |
| Corrected diff | Code đã sửa và cách kiểm chứng; commit tương ứng |

## 2. Ứng viên (chọn, tái hiện, rồi tự viết)

| # | Nguồn | Lỗi | Cách tái hiện |
|---|---|---|---|
| 1 | Slide 13 vs 26 | Hook realtime dùng deps `[roomId]` + callback `onMessage` mới mỗi render, hoặc `[messages]` | Đặt `messages` vào deps, gửi 10 tin, đếm socket ở Network → WS |
| 2 | Slide 31 | `import { client } from '@webmcp/runtime'`: kiểm xem package có tồn tại | `npm view @webmcp/runtime` |
| 3 | Slide 16 vs 27 | Consent gọi qua `navigator.modelContext.requestUserInteraction` thay vì tham số `client` của `execute` | So với spec WebMCP |
| 4 | Slide 25 | Read-modify-write gây lost update | Stress test 50 request đồng thời, so counter |
| 5 | Slide 14 | Change Stream trên MongoDB standalone báo lỗi | Chạy `watch()` với mongo không có `--replSet` |

## 3. Các mục audit

(chưa có)
