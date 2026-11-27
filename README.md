# MSIS207 Lab 05

Pure Reducer Architecture, Short-Video Reels, Real-Time và Agentic Web. Sinh viên: Quang Phú Hưng (24520626).

## Bài nào ở đâu

| Bài | Nội dung | Thư mục | Hướng dẫn |
|---|---|---|---|
| Exercise 0 | Split Context, derived pagination (Sprint 1) | [Exercise_Lab05/](Exercise_Lab05/), route `/ex0`, code ở `client/src/ex0-split-context/` | [README Exercise](Exercise_Lab05/README.md) |
| Exercise 1 | 60fps reels, Mongoose 8 `$inc` (Sprint 2) | [Exercise_Lab05/](Exercise_Lab05/), route `/ex1`, code ở `client/src/ex1-reels/` và `server/` | [README Exercise](Exercise_Lab05/README.md) |
| Exercise 2 | WebSocket không leak, Change Streams (Sprint 3) | [Exercise_Lab05/](Exercise_Lab05/), route `/ex2`, code ở `client/src/ex2-realtime/` và `server/` | [README Exercise](Exercise_Lab05/README.md) |
| Exercise 3 | WebMCP, consent gate (Sprint 3) | [Exercise_Lab05/](Exercise_Lab05/), route `/ex3`, code ở `client/src/ex3-webmcp/` | [README Exercise](Exercise_Lab05/README.md) |
| Homework 1 | Telemetry Reels Platform | [Homework_Lab05/](Homework_Lab05/), route `/reels`, code ở `client/src/features/reels/` | [README Homework, mục HW1](Homework_Lab05/README.md#hw1-telemetry-reels) |
| Homework 2 | Agentic WebMCP Copilot | [Homework_Lab05/](Homework_Lab05/), route `/copilot`, code ở `client/src/features/agent/` | [README Homework, mục HW2](Homework_Lab05/README.md#hw2-agentic-webmcp-copilot) |
| Homework 3 | Multi-Room Chat và Deploy | [Homework_Lab05/](Homework_Lab05/), route `/chat`, code ở `client/src/features/chat/` | [README Homework, mục HW3](Homework_Lab05/README.md#hw3-multi-room-chat-và-deploy) |

Bốn exercise nằm chung một app (`Exercise_Lab05/`), mỗi bài một folder và một route; bảng exercise → folder → sprint: [Exercise_Lab05/README.md](Exercise_Lab05/README.md).

Ba homework nằm chung một app vì chúng dùng chung state, Firebase, Pusher và database, và HW3 yêu cầu deploy full-stack. Bảng ánh xạ chi tiết từng yêu cầu sang file: [Homework_Lab05/README.md](Homework_Lab05/README.md).

## File nộp theo đề (slide 34)

| File | Vai trò |
|---|---|
| [project-rules.md](project-rules.md) | Luật kỹ thuật của lab |
| [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) | WBS tổng, trạng thái từng bài |
| [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md) | Lỗi AI đã gặp và cách sửa (15% điểm) |
| [.env.example](.env.example) | Chỉ tới file mẫu của từng project |
| [Agents.md](Agents.md) | Luật làm việc cho AI agent |
| [docs/Context.md](docs/Context.md) | Ghi chú đầy đủ nội dung slide |

## Chạy nhanh

Cần Node 22 trở lên và Docker (hoặc MongoDB Atlas). Change Streams cần replica set, nên MongoDB local chạy bằng [compose.yaml](compose.yaml):

```bash
docker compose up -d
```

Mỗi project (`client/`, `server/`) có `package.json` riêng; chạy `npm install` và `npm run dev` trong từng folder. Chi tiết: [Exercise_Lab05/README.md](Exercise_Lab05/README.md#3-chạy) và [Homework_Lab05/README.md](Homework_Lab05/README.md#3-chạy).
