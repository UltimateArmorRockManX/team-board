# Team Board — bài làm Course 4

Team Board là dự án bảng quản lý công việc cho nhóm sinh viên. Session 1 nghiên cứu cách diễn đạt prompt; Session 2 xây dựng đặc tả và ứng dụng full-stack CRUD.

Nội dung nộp: [báo cáo Session 1–2](docs/report-session01-02.md), [so sánh prompt](session01/lab01-notes.md), [problem statement](docs/problem-statement.md), [PRD](docs/PRD.md) và mã nguồn.

## Chạy trên Windows PowerShell
Node.js 22+, npm. Mở terminal tại thư mục `coursework` trong workspace:
```powershell
Set-Location D:\Work\Course4_ModernAISoftwareDeveloper_Materials\coursework
npm.cmd ci
npm.cmd run db:setup
npm.cmd run dev
```
Mở http://127.0.0.1:5173. API chạy ở http://127.0.0.1:3001; health: http://127.0.0.1:3001/health. Dừng bằng Ctrl+C.
`npm.cmd` tránh lỗi ExecutionPolicy của npm.ps1; không cần đổi cấu hình PowerShell. Lần đầu cần mạng để tải package. Lockfile được lưu để cài lại đúng phiên bản.

Scripts tự cung cấp SQLite URL mặc định; không cần tạo `.env`. `.env.example` ghi các cấu hình mẫu. Dữ liệu local nằm ở `server/prisma/dev.db`, không commit. `PORT` có thể ghi đè API, nhưng khi đổi cần cập nhật cả Vite proxy; mặc định giữ 3001.

## Hai phiên bản Session 1
Chạy mỗi lệnh trong một terminal từ coursework/:
```powershell
npm.cmd run dev:vague
npm.cmd run dev:structured
```
Vague: http://127.0.0.1:5174; structured: http://127.0.0.1:5175. Bản vague cố ý tối thiểu để quan sát thiếu yêu cầu, dữ liệu mất sau reload. Structured dùng localStorage; dữ liệu không chia sẻ giữa trình duyệt.

## Kiểm tra
```powershell
npm.cmd run build
npm.cmd run lint
npm.cmd test
```
21 test API dùng `server/prisma/test.db`, xóa task **chỉ trong DB test** trước từng test. Dev DB không bị test sử dụng.

Lần đầu cài Chromium **trong workspace** rồi chạy E2E:
```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location) '.cache/ms-playwright'
node node_modules/@playwright/test/cli.js install chromium
npm.cmd run test:e2e
```
E2E tự chạy/dừng cả ba web app, migrate `e2e.db` riêng. Đóng dev servers trước để tránh trùng cổng. E2E tạo ảnh trong `docs/evidence/`; không thao tác dev DB. Không chạy đồng thời nhiều test API cùng một test.db.

## Cấu trúc
| Đường dẫn | Nội dung |
|---|---|
| client/ | React/Vite/TypeScript/CSS, trang CRUD |
| server/ | Express/zod/Prisma/SQLite, migration và test API |
| session01/ | Hai app, prompts, ghi chép so sánh |
| docs/problem-statement.md | M0 theo template |
| docs/PRD.md | 5 Must stories, acceptance criteria, scope |
| CLAUDE.md | Lệnh, cấu trúc, quy ước làm việc cho agent |
| docs/report-session01-02.md | Báo cáo để người học rà soát và trình giảng viên |

## Giới hạn hiện tại
Chạy localhost, chưa xác thực/phân quyền; chưa public deployment. CRUD + trạng thái đã có; lọc/tìm kiếm/hạn chưa có. Chưa khảo sát người dùng, chưa xác nhận README trên máy thành viên khác. Chưa có minh chứng PR, collaborator hoặc protected main. Xem [kết quả kiểm tra](docs/evidence/verification.md).

Prisma 6 được pin để giữ cấu hình SQLite của lab; tham chiếu [tài liệu v6](https://www.prisma.io/docs/orm/v6/overview/databases/sqlite). Mount React dùng [createRoot](https://react.dev/reference/react-dom/client/createRoot). Không coi các dependency được pin là bản mới nhất.
