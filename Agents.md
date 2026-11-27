# Agents.md — Hướng dẫn cho AI agent (Lab 05)

Đọc [docs/Context.md](docs/Context.md) và [project-rules.md](project-rules.md) trước. AI sinh code, con người kiểm chứng ("Generate with AI. Verify with Engineering.").

## 1. Nguyên tắc

1. **Atomic:** mỗi lượt làm **một** task ID trong WBS của bài đang làm ([Exercise](Exercise_Lab05/TASK_DECOMPOSITION.md) hoặc [Homework](Homework_Lab05/TASK_DECOMPOSITION.md)).
2. **Contract-first:** có contract (API, state shape, tên event Pusher, schema tool WebMCP) rồi mới viết code.
3. **Test trước:** test đỏ, code tối thiểu, dọn.
4. **Verify-before-claim:** chỉ nói "xong" khi đã chạy lệnh kiểm chứng và thấy output thật.
5. **Đơn giản, bám đề:** làm đúng yêu cầu kỹ thuật trong [docs/Context.md](docs/Context.md), không over-engineer, không thêm thư viện hay abstraction ngoài đề. Không cần chuẩn bị riêng cho phần bảo vệ trực tiếp.
6. **Đúng chỗ:** code homework đặt đúng folder của homework đó (`features/reels` = HW1, `features/agent` = HW2, `features/chat` = HW3). Code dùng chung đặt ở `context/`, `lib/`. Thêm file mới thì cập nhật bảng trong [Homework_Lab05/README.md](Homework_Lab05/README.md).

## 2. Lỗi AI hay phạm ở lab này (slide 29)

- Đặt `messages` vào deps của effect Pusher.
- Sinh Firebase v8 (`firebase.initializeApp()`, `firebase.auth()`).
- Mongoose callback và option `useNewUrlParser`.
- Cài `react-ticker`, MUI v4.
- Tool WebMCP mutation không gọi `requestUserInteraction()`.
- Bịa package: kiểm `npm view <pkg>` trước khi cài (ví dụ `@webmcp/runtime` ở slide 31).

Gặp lỗi thật thì ghi lại để người dùng viết vào [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md). Không bịa prompt, bằng chứng hay commit hash.

## 3. Kiểm chứng

- Client: `npm test`, `npm run lint`, `npm run build`. Server: `npm test`.
- Grep lặp lại được: `grep -rn "firebase.initializeApp\|react-ticker\|@material-ui\|useNewUrlParser" */client/src */server/src` phải ra 0 dòng.
- DevTools: Network → WS (đúng 1 socket), Profiler (sibling không render lại), Lighthouse.

## 4. Git

Hỏi người dùng trước khi commit hoặc push trong Lab05. Commit atomic, chỉ `git add` đúng file của task, không `--force`, không `--no-verify`.

## 5. Trả lời

Tiếng Việt, thuật ngữ kỹ thuật giữ tiếng Anh. Nêu rõ đã verify gì và chưa verify gì.
