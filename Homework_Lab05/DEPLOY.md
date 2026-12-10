# Deploy Homework Lab 05

Mô hình: **MongoDB Atlas M0** (database) → **Render** (API Express) → **Firebase Hosting** (client React).
Bạn tự tạo service và tự dán secret vào dashboard; không dán secret vào chat hay commit vào repo.

Làm theo đúng thứ tự dưới đây, vì bước sau cần URL của bước trước. Trong hướng dẫn, `<project-id>` là Firebase project id đang dùng cho đăng nhập Google.

## 1. MongoDB Atlas (M0, miễn phí)

1. Tạo cluster **M0**. Atlas luôn chạy replica set, nên Change Streams của HW3 dùng được.
2. **Database Access**: tạo user có quyền `readWrite`, mật khẩu tự sinh.
3. **Network Access**: thêm `0.0.0.0/0`. Render gói free không có IP tĩnh; dữ liệu vẫn được bảo vệ bằng user và mật khẩu.
4. **Connect → Drivers**: copy chuỗi kết nối, chèn tên database `lab05_homework` vào trước dấu `?`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/lab05_homework?retryWrites=true&w=majority`
5. Seed dữ liệu case (chạy trên máy, một lần): đặt chuỗi trên vào `MONGODB_URI` trong `Homework_Lab05/.env`, rồi chạy `cd server && npm run seed`. Kết quả mong đợi: `Seeded 6 reel(s)`.

## 2. Render (API)

**New → Web Service**, chọn repo GitHub của lab.

| Mục              | Giá trị                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Root Directory    | `Homework_Lab05/server`                                                                             |
| Runtime           | Node                                                                                                  |
| Build Command     | `npm ci --omit=dev` (bỏ devDependencies; `mongodb-memory-server` không phải tải mongod 74 MB) |
| Start Command     | `npm start`                                                                                         |
| Health Check Path | `/api/health`                                                                                       |
| Instance          | Free                                                                                                  |

**Environment Variables** (ô "Secret" là giá trị bí mật):

| Biến                                                 | Giá trị                                                             | Secret |
| ----------------------------------------------------- | --------------------------------------------------------------------- | ------ |
| `MONGODB_URI`                                       | chuỗi Atlas ở bước 1                                              | có    |
| `CLIENT_ORIGIN`                                     | `https://<project-id>.web.app,https://<project-id>.firebaseapp.com` | không |
| `TRUST_PROXY`                                       | `1`                                                                 | không |
| `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_CLUSTER` | từ Pusher dashboard                                                  | không |
| `PUSHER_SECRET`                                     | từ Pusher dashboard                                                  | có    |
| `FIREBASE_PROJECT_ID`                               | `<project-id>`                                                      | không |
| `GOOGLE_APPLICATION_CREDENTIALS`                    | `/etc/secrets/firebase-sa.json`                                     | không |

**Secret Files**: thêm file tên `firebase-sa.json`, dán nội dung file service account Firebase Admin. Render gắn file này vào `/etc/secrets/firebase-sa.json`.

Kiểm tra sau khi deploy xong:

- `https://<render-app>.onrender.com/api/health` trả `{"ok":true}`.
- Log của Render có dòng `Change stream → Pusher: on`.

> Gói free tự ngủ sau 15 phút không có request. Request đầu tiên sau đó mất khoảng 50 giây. Khi mở demo, gọi `/api/health` trước một lần để đánh thức server.

## 3. Firebase Hosting (client)

1. Kiểm `Homework_Lab05/.env` có đủ biến `VITE_*`, và đặt `VITE_API_URL=https://<render-app>.onrender.com` (không có `/` ở cuối). Vite ghi các giá trị này vào bundle lúc build.
2. Build và deploy từ `Homework_Lab05/client`:

   ```bash
   npm run build
   npx firebase-tools login          # một lần, mở trình duyệt
   npx firebase-tools deploy --only hosting --project <project-id>
   ```
3. **Authentication → Settings → Authorized domains**: `<project-id>.web.app` và `<project-id>.firebaseapp.com` thường đã có sẵn. Nếu thiếu thì thêm vào, nếu không popup đăng nhập Google sẽ báo `auth/unauthorized-domain`.

Sau khi đổi `VITE_API_URL` hay biến `VITE_*` nào khác, phải build và deploy lại client.

## 4. Kiểm chứng sau deploy

- [ ] `https://<project-id>.web.app/llms.txt` và `/robots.txt` mở được.
- [ ] `/reels`: tải 6 clip. Đăng nhập rồi ký một clip được 201; ký lại lần nữa thấy báo "đã ký".
- [ ] `/copilot`: gọi `queryEvidenceTelemetry` và `compareBanTimeline`; `draftCommunityAppeal` hiện hộp xác nhận, đồng ý thì nháp xuất hiện trong danh sách.
- [ ] `/chat`: mở 2 tab, gửi tin ở tab này thì tab kia nhận ngay. Trong DevTools → Network → WS chỉ có 1 socket tới `pusher.com` sau 20 tin.
- [ ] Gọi `POST /api/v2/rooms/hen-ho/messages` không kèm token: nhận 401.
- [ ] Lighthouse (Accessibility) ở `/chat` đạt ≥ 95.
- [ ] Ghi URL client và API vào mục 4 của [README.md](README.md).
