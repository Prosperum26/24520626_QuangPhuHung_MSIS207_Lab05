# AI Failure Audit — Lab 05

> Chiếm 15% điểm. **Nội dung do bạn viết từ lỗi thật bạn đã gặp.** AI chỉ chỉnh câu chữ và định dạng, không bịa prompt, bằng chứng, commit hash hay kết quả DevTools.
> Trạng thái: 1 mục (Exercise 0).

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

### Mục 1: Test Profiler không phát hiện được re-render từ context (Exercise 0, E0-04)

| Phần | Nội dung |
|---|---|
| Failure prompt | "ổn đấy, tiếp tục hoàn thiện các phần còn lại đi, giao diện thì đổi mới tí đừng theo lối mòn mấy lab cũ" (yêu cầu làm tiếp E0-04 đến E0-08; tiêu chí E0-04 trong WBS: "đổi trang thì `<Profiler>` của toggle không ghi thêm lần render") |
| Output sai | AI (Claude) viết test bọc `<ThemeToggle />` trong `<Profiler onRender={() => renders++}>`, bấm một nút dispatch `SET_PAGE`, rồi `expect(renders).toBe(before)`. Test xanh và AI coi đó là bằng chứng split context hoạt động |
| Root cause | `onRender` của `<Profiler>` không được gọi khi component con render lại do **context** đổi (update lan qua context propagation, không đi qua chính fiber của Profiler). Test luôn xanh dù `ThemeToggle` có đọc state hay không, nên nó không chứng minh được gì. Đây là kiểu "test xanh giả" |
| Bằng chứng | Mutation check: thêm `useAppState()` vào `ThemeToggle.jsx` rồi chạy test cũ: **3/3 passed** (đáng lẽ phải fail). Test debug riêng: một component đọc `useAppState()` bọc trong `<Profiler>` hiển thị `currentPage` đổi từ 1 sang 2 sau khi bấm, nhưng bộ đếm `onRender` vẫn là 1 |
| Corrected diff | Bỏ `<Profiler>`; render `ThemeToggle` **chỉ** trong `<AppDispatchContext.Provider value={vi.fn()}>`. Nếu component đọc `useAppState()` thì hook ném lỗi và test fail. Kiểm lại hai chiều: bản cố tình sai → 1 failed, bản gốc → 3/3 passed. Commit `acb0ec5` (`ThemeToggle.test.jsx`). Kiểm thêm trên Edge thật bằng hook của React DevTools: `Exercise_Lab05/evidence/ex0-render-log.json` (có kiểm ngược) |
