# Team Board — bài làm Course 4, Session 1–10
Ứng dụng quản lý công việc nhóm: CRUD, ba trạng thái, lọc assignee, tìm tiêu đề,
deadline/quá hạn và sắp xếp. Đã chuẩn bị mã nguồn, báo cáo và demo xuyên 10 session.
[Trạng thái nghiệm thu từng session](docs/course-progress.md) ghi rõ phần local
đã chạy và phần cần nhóm/GitHub/hosting. Chưa có public URL.

## Chạy local trên Windows PowerShell
Node 22.19+, npm. Từ thư mục coursework:
```powershell
npm.cmd ci --legacy-peer-deps
npm.cmd run db:setup
npm.cmd run dev
```
Mở http://127.0.0.1:5173. API http://127.0.0.1:3001, health /health.
Ctrl+C dừng. Không cần .env; script dùng dev.db. Biến shell/hosting mới được đọc,
.env.example là tài liệu cấu hình. npm.cmd tránh ExecutionPolicy của npm.ps1.

Nếu hệ thống có enterprise root CA và Node báo lỗi certificate, dùng terminal này:
`$env:NODE_OPTIONS = '--use-system-ca'`; giữ xác minh TLS.
Không cần thay setting npm/global. Cài đặt dùng --legacy-peer-deps vì npm 9 có lỗi
resolution với nhóm workspace/peer dependency hiện tại; lockfile đã lưu.

## Kiểm tra
```powershell
npm.cmd run build
npm.cmd run lint
npm.cmd test
npm.cmd run security:check
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location) '.cache/ms-playwright'
node node_modules/@playwright/test/cli.js install chromium
npm.cmd run test:e2e
npm.cmd run drill
```
Unit/API dùng test.db; E2E tự migrate và reset **chỉ e2e.db**; drill dùng drill.db.
Dev.db giữ dữ liệu người dùng. Đóng dev servers trước E2E tránh trùng cổng.
[Output và số liệu cuối](docs/evidence/verification.md).
Semgrep và PostgreSQL integration có workflow, chưa có Actions run.
Audit runtime hiện không có findings; full toolchain còn 4 high Prisma, xem report.

## Session 1: hai prompt
`npm.cmd run dev:vague` → 5174, mất dữ liệu sau reload.
`npm.cmd run dev:structured` → 5175, có validation/localStorage.
Đây là hai biến thể của bài tập, không phải kết quả benchmark nhiều model.

## Tài liệu cho 10 session
| Session | Nội dung bài làm |
|---|---|
| 1 | [Prompt comparison](session01/lab01-notes.md), [prompts](session01/prompts.md), [M0](docs/problem-statement.md) |
| 2 | [Báo cáo M0/M1](docs/report-session01-02.md), [PRD](docs/PRD.md), [agent context](CLAUDE.md) |
| 3 | [Plan/build/verify](docs/session03-plan-build-verify.md), [PR lọc](docs/pr-us03-filter.md), [PR search](docs/pr-us04-search.md) |
| 4 | [Testing/TDD/CI](docs/session04-testing.md) |
| 5 | [Automations + MCP](docs/automations.md), [F4 PR](docs/pr-feature04-sort.md) |
| 6 | [UI/MVP/a11y](docs/session06-mvp.md), [variants](docs/ui-variants.html), [feedback backlog](docs/mvp-feedback.md) |
| 7 | [Security report](docs/security-report.md) |
| 8 | [Review comparison](docs/review-comparison.md), [bug hunt](docs/bug-hunt.md) |
| 9 | [Deploy status](docs/session09-deploy.md), [runbook](docs/runbook.md), [postmortem](docs/postmortem-drill.md) |
| 10 | [Demo Day/Q&A](docs/session10-demo-day.md), [final report](docs/final-report.md), [slides PDF](docs/demo-day.pdf), [backup video](docs/demo-backup.webm) |

[Nhật ký agent](logs/agent-worklog.md), [hướng dẫn log cá nhân](logs/individual-guide.md),
[checklist trước nộp](docs/submission-checklist.md), [Git do người học thực hiện](docs/git-guide.md).

## Kiến trúc và deploy
Local: Browser → React/Vite proxy → Express → Prisma/SQLite.
Production đã chuẩn bị: static frontend Vercel → backend Render → PostgreSQL.
[render.yaml](render.yaml), [vercel.json](vercel.json), [.env.example](.env.example),
[workflow](.github/workflows/ci.yml), [runbook đầy đủ](docs/runbook.md).

`npm.cmd run build:production` generate Prisma PostgreSQL + build.
`npm.cmd run db:deploy:production` chỉ chạy khi có DB env thật.
Sau build:production, local dùng `npm.cmd run db:setup` để regenerate SQLite.
Không áp migration SQLite lên PostgreSQL.

## Nhóm, URL và giới hạn
Tên nhóm/thành viên/MSSV/phân vai: chưa cung cấp. Mọi vai trò chỉ là đề xuất,
không xác nhận đã có đóng góp/PR/review người thật.
Public frontend/backend/repo/release URL: chưa có.
Bảng public đọc được mọi nội dung demo; shared token cho ghi mọi task. Chưa auth
theo người, private board, realtime, pagination, rate limit, hay kiểm soát sửa
đồng thời. Không dùng dữ liệu nhạy cảm; chỉ local/demo trong khóa học.

Bộ tài liệu Session01–10 ở thư mục cha là nguồn đề bài được giữ nguyên.
