# TASK_DECOMPOSITION — Lab 05 (WBS tổng)

> Bức tranh tổng: bài nào, nằm ở đâu, trạng thái. Chi tiết từng task nằm trong WBS của folder bài.
> Luật: mỗi prompt AI tham chiếu đúng một task ID. Tick `[x]` chỉ khi đã chạy lệnh kiểm chứng và thấy output thật.

## 1. Bản đồ bài

| Bài | Nội dung | Thư mục | WBS | Trạng thái |
|---|---|---|---|---|
| Exercise 0–3 | Ex 0.1–3.2 (Sprint 1–3), mỗi bài một folder `client/src/exN-*` | `Exercise_Lab05/` | [WBS Exercise](Exercise_Lab05/TASK_DECOMPOSITION.md) | Đã scaffold |
| Homework 1 | Telemetry Reels (slide 19, 30) | `Homework_Lab05/` → `features/reels/` | [WBS Homework, nhóm H1](Homework_Lab05/TASK_DECOMPOSITION.md) | Đã scaffold |
| Homework 2 | Agentic WebMCP Copilot (slide 20, 31) | `Homework_Lab05/` → `features/agent/` | [WBS Homework, nhóm H2](Homework_Lab05/TASK_DECOMPOSITION.md) | Đã scaffold |
| Homework 3 | Multi-Room Chat và Deploy (slide 21, 32) | `Homework_Lab05/` → `features/chat/` | [WBS Homework, nhóm H3](Homework_Lab05/TASK_DECOMPOSITION.md) | Đã scaffold |

## 2. Quy ước

- **Task ID:** `E0`–`E3` cho Exercise (ví dụ `E1-04`); `H0` (nền dùng chung), `H1`, `H2`, `H3` cho homework.
- **Commit:** atomic, Conventional Commits, scope theo bài: `feat(ex0): ...`, `feat(hw1): ...`, `feat(hw3-server): ...`.
- **Bằng chứng:** `Exercise_Lab05/evidence/`, `Homework_Lab05/evidence/hw1|hw2|hw3/`.

## 3. Cổng kiểm tra chung

- Client: `npm test`, `npm run lint`, `npm run build`. Server: `npm test`.
- `git ls-files | grep -E "\.env$|service-account"` ra 0 dòng.
- Không có API trong danh sách cấm ở [project-rules.md §4](project-rules.md).
