# Lab 05 — Cấu trúc repo (design ngắn)

## Mục tiêu

Repo nộp Lab 5 (Exercise Sprint 1–3 + Homework 1–3) giữ quy ước Lab 04, đồng thời giảng viên tìm ngay được phần của từng homework.

## Approaches

| | Cách | Được | Mất |
|---|---|---|---|
| A | Như Lab 04: mỗi homework một app riêng | Chấm độc lập | Chép lặp hook realtime, Firebase, model; chỉ HW3 được deploy |
| **B (chọn)** | Exercise riêng; 3 homework chung `Homework_Lab05/`, chia `features/reels|agent|chat` | Không lặp code, deploy một lần demo đủ 3 HW, khớp repo tree slide 34 | Các HW phụ thuộc nhau; cần README ánh xạ rõ |

Người dùng chọn B, kèm yêu cầu README ghi rõ phần nào thuộc homework nào.

## Quyết định

- Exercise: một app, folder theo exercise (`ex0-split-context`, `ex1-reels`, `ex2-realtime`, `ex3-webmcp`), route `/ex0`–`/ex3`, task ID `E0`–`E3`. Sprint chỉ là cột ghi chú vì Sprint 3 gộp cả Ex 2 và Ex 3. Bảng ở `Exercise_Lab05/README.md`. Người dùng chọn cách này thay cho chia folder theo sprint hoặc 4 app riêng.
- Ánh xạ homework: route (`/reels`, `/copilot`, `/chat`), folder feature, file server, `evidence/hwN/`, nhóm task `H1/H2/H3`. Bảng ở `Homework_Lab05/README.md`, link từ README gốc.
- Code dùng chung (`context/`, `lib/`, `db.js`, `realtime/pusher.js`) tách khỏi folder feature, có bảng "dùng bởi".
- MongoDB local qua `compose.yaml` chạy replica set một node (Change Streams bắt buộc); test server dùng `mongodb-memory-server`.
- Một `.env` cho mỗi project (client + server), `envDir: '..'` như Lab 04.

## Quyết định của Claude (người dùng kiểm lại)

- CSS Modules thay vì Tailwind (slide 16 nhắc Tailwind; Lab 04 dùng CSS Modules).
- `mongoose@^8` ghim major vì đề yêu cầu Mongoose 8.
- Không cài `@webmcp/runtime` khi chưa xác minh package tồn tại; dùng shim tự viết cho `navigator.modelContext`.
