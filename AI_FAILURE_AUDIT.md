# AI Failure Audit — Lab 05

> Chiếm 15% điểm. **Nội dung do bạn viết từ lỗi thật bạn đã gặp.** AI chỉ chỉnh câu chữ và định dạng, không bịa prompt, bằng chứng, commit hash hay kết quả DevTools.
> Trạng thái: 2 mục (Exercise 0, Exercise 2).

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
| 6 | Slide 32 (đã gặp, Ex 2) | Code mẫu `admin.auth().verifyIdToken()` và `admin.credential.cert()`: firebase-admin v14 không còn `auth` / `credential` trên default export | `import admin from 'firebase-admin'; admin.credential` → `undefined`. Bản sửa dùng `firebase-admin/app` + `firebase-admin/auth`: `Exercise_Lab05/server/src/firebaseAdmin.js` (commit `1690db7`) |
| 7 | Ex 2, E2-07 (đã gặp) | AI viết `firebase.js` gọi `getAuth(initializeApp(config))` ngay khi import: máy thiếu `.env` thì ném `auth/invalid-api-key` và sập cả app, kể cả `/ex0`, `/ex1` | Chạy `VITE_FIREBASE_API_KEY= npx vitest run src/App.test.jsx` với bản cũ → `FirebaseError: auth/invalid-api-key`, 0 test chạy. Bản sửa chỉ khởi tạo khi có key (commit `58715b8`), kiểm lại 59/59 pass khi không có key |
| 8 | Ex 2, E2-02 (đã gặp) | AI viết test dùng `vi.fn().mockRejectedValue(...)`: Vitest 5 đánh fail test dù middleware đã bắt lỗi và trả đúng 401 | In `res.status` trong test → `401 {"error":"Unauthorized"}` nhưng test vẫn đỏ. Sửa bằng stub hàm thường (`verifyFirebaseToken.test.js`, commit `1690db7`) |
| 10 | Ex 3, E3-03 (đã gặp) | Test do AI viết gọi `vi.unstubAllGlobals()` trong `afterEach`, trong khi `cleanup()` nằm ở `setup.js`. Vitest chạy hook `afterEach` theo kiểu stack nên stub bị gỡ **trước** khi unmount, và render còn treo gặp `IntersectionObserver is not defined`. `Ex1Page.test.jsx` đỏ 1/5 lần chạy | Chạy suite 5 lần: 1 lần đỏ. Sửa bằng gọi `cleanup()` trước khi gỡ stub (commit `61cf9e1`), sau đó 8/8 lần xanh |
| 11 | Ex 3, E3-04 (đã gặp) | Hook WebMCP do AI viết theo đúng slide 15: `return () => navigator.modelContext.unregisterTool(...)`. Cleanup đọc lại `navigator` lúc unmount, nên nếu `modelContext` đã bị thay hoặc gỡ thì sẽ ném `Cannot read properties of undefined (reading 'unregisterTool')` | Test xoá `navigator.modelContext` trước khi unmount → 5/7 test đỏ với lỗi trên. Sửa: giữ tham chiếu `modelContext` lúc đăng ký và gỡ trên đúng tham chiếu đó (commit `c1bea15`) |
| 9 | Ex 2, E2-08 (đã gặp, bảo mật) | Script evidence của AI dùng `createCustomToken` với `applicationDefault()`: v14 gọi IAM `signBlob` (403 vì API chưa bật), và object lỗi in nguyên `Authorization: Bearer ya29…` (OAuth access token). Lệnh `2>&1 \| Set-Content` đã ghi token đó vào `evidence/ex2-auth.txt` | Đã viết thành **Mục 2** bên dưới |
## 3. Các mục audit

### Mục 1: Test Profiler không phát hiện được re-render từ context (Exercise 0, E0-04)

| Phần | Nội dung |
|---|---|
| Failure prompt | "ổn đấy, tiếp tục hoàn thiện các phần còn lại đi, giao diện thì đổi mới tí đừng theo lối mòn mấy lab cũ" (yêu cầu làm tiếp E0-04 đến E0-08; tiêu chí E0-04 trong WBS: "đổi trang thì `<Profiler>` của toggle không ghi thêm lần render") |
| Output sai | AI (Claude) viết test bọc `<ThemeToggle />` trong `<Profiler onRender={() => renders++}>`, bấm một nút dispatch `SET_PAGE`, rồi `expect(renders).toBe(before)`. Test xanh và AI coi đó là bằng chứng split context hoạt động |
| Root cause | `onRender` của `<Profiler>` không được gọi khi component con render lại do **context** đổi (update lan qua context propagation, không đi qua chính fiber của Profiler). Test luôn xanh dù `ThemeToggle` có đọc state hay không, nên nó không chứng minh được gì. Đây là kiểu "test xanh giả" |
| Bằng chứng | Mutation check: thêm `useAppState()` vào `ThemeToggle.jsx` rồi chạy test cũ: **3/3 passed** (đáng lẽ phải fail). Test debug riêng: một component đọc `useAppState()` bọc trong `<Profiler>` hiển thị `currentPage` đổi từ 1 sang 2 sau khi bấm, nhưng bộ đếm `onRender` vẫn là 1 |
| Corrected diff | Bỏ `<Profiler>`; render `ThemeToggle` **chỉ** trong `<AppDispatchContext.Provider value={vi.fn()}>`. Nếu component đọc `useAppState()` thì hook ném lỗi và test fail. Kiểm lại hai chiều: bản cố tình sai → 1 failed, bản gốc → 3/3 passed. Commit `acb0ec5` (`ThemeToggle.test.jsx`). Kiểm thêm trên Edge thật bằng hook của React DevTools: `Exercise_Lab05/evidence/ex0-render-log.json` (có kiểm ngược) |

### Mục 2: Script evidence in nhầm OAuth access token ra output và ghi vào file evidence (Exercise 2, E2-08)

| Phần | Nội dung |
|---|---|
| Failure prompt | "ok á làm đi, và hoàn thiện ex2" (AI tự viết script chụp evidence E2-08: lấy Firebase ID token thật bằng `createCustomToken` rồi gọi API, lưu kết quả vào `evidence/ex2-auth.txt`) |
| Output sai | AI chạy script bằng `node ... 2>&1 \| Tee-Object ...; $out \| Set-Content ../evidence/ex2-auth.txt`, gộp cả stderr vào file evidence. `createCustomToken` lỗi 403, Node in nguyên object `FirebaseAuthError`, trong đó có header `Authorization: Bearer ya29.…` (OAuth access token của service account). Token đó hiện ra terminal và bị ghi vào `evidence/ex2-auth.txt` (142 dòng), là file sắp được commit lên repo public |
| Root cause | (1) Script để lỗi không bắt, nên Node in toàn bộ object lỗi. Object lỗi của firebase-admin chứa cả request config, kể cả header xác thực. (2) Redirect `2>&1` vào file evidence: output lỗi bị coi như kết quả. (3) Lỗi gốc 403: `applicationDefault()` trong firebase-admin v14 ký custom token qua IAM `signBlob` (project chưa bật IAM Service Account Credentials API) thay vì ký tại máy bằng private key |
| Bằng chứng | Kiểm file ngay sau lần chạy lỗi: `exists, lines: 142`, `has token: True` (`Select-String -Pattern 'ya29'`). File đã được xoá trước `git add`; `git status --short` sạch, nên token không vào lịch sử git. Không in lại token ở đây. Access token loại này hết hạn sau khoảng 1 giờ; private key của service account không bị lộ |
| Corrected diff | Trong script evidence: `initializeApp({ credential: cert(process.env.GOOGLE_APPLICATION_CREDENTIALS) })` để ký custom token tại máy; `process.on('uncaughtException', (err) => { console.error('FAILED:', err.code, err.message.split('\n')[0]); process.exit(1); })` để lỗi chỉ in message; script tự `writeFileSync` file evidence **chỉ khi chạy thành công**, không redirect stderr vào file. Chạy lại: `evidence/ex2-auth.txt` chỉ có 401 / 401 / 201 / 400, không có token. Thêm bước quét diff đã stage trước khi commit (`ya29\.`, `BEGIN PRIVATE KEY`, `private_key`, `AIza…`): 0 kết quả. Commit evidence sạch: `00bf133` |
