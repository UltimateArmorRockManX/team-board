# Session 9 — Runbook Team Board

## 1. Trạng thái và trách nhiệm
Local API: http://127.0.0.1:3001; UI: http://127.0.0.1:5173.
Public frontend/backend URL: **chưa triển khai**. Người trực vận hành: chưa phân công.
Repository dự kiến có gốc là coursework/. Không coi file workflow là Actions run.

## 2. Chạy local (Node 22.19+)
Từ coursework trong PowerShell:
```powershell
npm.cmd ci --legacy-peer-deps
npm.cmd run db:setup
npm.cmd run dev
```
Không cần tạo .env. Nếu cần đặt config, dùng environment của shell; ứng dụng không
tự load .env. DB dev không bị reset. Ctrl+C dừng server.
Nếu Node báo lỗi chứng chỉ trên máy có enterprise root CA, dùng trust store hệ
thống cho terminal: `$env:NODE_OPTIONS = '--use-system-ca'`; không tắt TLS verify.

## 3. Cấu hình
| Biến | Local | Production |
|---|---|---|
| DATABASE_URL | file:./dev.db | PostgreSQL secret từ nhà cung cấp |
| NODE_ENV | development | production |
| PORT | 3001 | hosting cung cấp |
| ALLOWED_ORIGINS | Vite origin | một hoặc nhiều HTTPS origins chính xác, ngăn cách comma, không path/slash cuối |
| WRITE_TOKEN | trống, chỉ local loopback | secret ngẫu nhiên ≥32 ký tự; không VITE_* |
| VITE_API_URL | trống dùng proxy | HTTPS backend URL, build-time public config |

Production fail nếu thiếu DB/origin/token; bind 0.0.0.0. Token nhập vào UI password
field chỉ giữ trong React memory; reload sẽ khóa quyền ghi.
Health/public GET không cần token; token được ghi mọi task. Public chỉ dùng dữ liệu
demo, không có private board/ownership/user login.

## 4. Deploy đã chuẩn bị, chưa thực hiện
Hai migration trees: SQLite ở server/prisma; PostgreSQL ở server/prisma-postgres.
Không chạy SQL SQLite lên PostgreSQL, không coi schema validate là migration đã chạy.
Prisma Client được generate theo provider lúc build; không dùng client SQLite
cho PostgreSQL hoặc ngược lại.

### Backend Render
Import repo gốc coursework, dùng render.yaml ở root, hoặc nhập các lệnh:
- Build: `npm ci --legacy-peer-deps && npm run build:production`.
- Start: `npm run db:deploy:production && npm run start -w server`.
- Health: /health. Chọn plan/tài khoản theo điều kiện thực tế, không giả định free tier.
- Đặt DATABASE_URL, ALLOWED_ORIGINS, WRITE_TOKEN trong secret settings.
Migration chạy trước listen và fail thì app không start. Khi scale nhiều instance,
chuyển migration sang release job để tránh chạy đồng thời.

### Frontend Vercel
Import cùng repo; root directory là **.** (gốc coursework), config vercel.json:
install npm ci --legacy-peer-deps; build npm run build -w client; output client/dist.
Đặt VITE_API_URL trước build. Thay đổi biến này cần rebuild.
Cập nhật ALLOWED_ORIGINS backend bằng origin frontend thật rồi restart backend.
Không đặt WRITE_TOKEN ở Vercel client env.

### Sau deploy
Mở /health: 200 và db ok. Mở UI trên điện thoại thật; GET được, write thiếu token
bị 401; nhập token riêng ngoài bản ghi hình để thử create/edit/status/delete.
Lưu URL/screenshot health/log viewer/Actions run vào README/evidence.
Chưa có tài khoản/connection string trong workspace; không tự tạo URL hoặc secret.

## 5. Logs và chẩn đoán
Một JSON line/request: method, path (không query), status, durationMs, requestId.
Lỗi server level 50 chỉ log stack frames, không body/headers/error message có data.
Client giữ requestId cho lỗi 500/503 để đối chiếu. stdout do hosting thu thập.

| Triệu chứng | Kiểm tra đầu | Khắc phục |
|---|---|---|
| API 503 | /health và DB availability | Xác nhận DB config/network rồi phục hồi |
| Write 401 | token đã nhập/chưa reload? | Nhập lại hoặc rotate token, không đưa lên URL |
| Browser 403 | Origin đúng frontend không? | Sửa allowlist exact-origin, restart |
| UI fetch lỗi | VITE_API_URL/build và health | Cấu hình đúng rồi rebuild frontend |
| API không start | required config, migration logs | Sửa thiếu config; không fallback sang DB local production |
| Test DB record ngẫu nhiên | runner concurrency | Chỉ một suite cho một DB; fileParallelism=false |

## 6. Incident và rollback
Acknowledge phạm vi → lấy health/requestId/log đã bỏ secrets → đối chiếu thay đổi
gần nhất → giảm tác động (rollback code hoặc phục hồi config) → xác nhận health
và CRUD → ghi postmortem. Không tự gửi log/secrets vào chat.
Rollback app về release đã chạy tốt trong hosting dashboard. Không rollback DB
bằng xóa bảng. Migration v1 chỉ thêm nullable field: code M1 cũ bỏ qua field được,
nhưng phải kiểm tra khả năng tương thích trước rollback thật.
Backup/restore PostgreSQL thực hiện theo nhà cung cấp và cần kiểm chứng staging.

## 7. Drill local đã chạy
`npm.cmd run drill` tạo/migrate drill.db riêng, inject đường dẫn DB không tồn tại,
quan sát 503, khôi phục config và probe create/delete.
[Postmortem](postmortem-drill.md), [timeline](evidence/incident-drill.json).
Đây là fault agent tạo trên local, chưa phải instructor-led production drill.

Tham khảo: [Prisma v6 CLI](https://www.prisma.io/docs/orm/v6/reference/prisma-cli-reference),
[Render Blueprints](https://render.com/docs/blueprint-spec),
[Vercel project configuration](https://vercel.com/docs/project-configuration).
