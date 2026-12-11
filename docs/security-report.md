# Session 7 — Security report: Team Board
Ngày kiểm tra: 02/12/2026, Asia/Bangkok. Phạm vi: mã nguồn coursework và dependency
npm; bản demo chưa public. Báo cáo không chứng nhận hệ thống an toàn tuyệt đối.

## 1. Scans và phạm vi
| Tool / phép kiểm tra | Kết quả thật | Minh chứng |
|---|---|---|
| npm audit trước cập nhật | 18 package findings: 4 critical, 6 high, 8 moderate | [before](evidence/audit-before.json) |
| npm audit sau cập nhật | Còn 4 high trong Prisma CLI và dependency bắc cầu | [after](evidence/audit-after.json) |
| npm audit --omit=dev | 0 findings ở snapshot registry lúc chạy | [runtime](evidence/audit-runtime.json) |
| Source policy scan cục bộ | 0 khớp 3 mẫu cấm (eval, rawUnsafe SQL, HTML injection) | [JSON](evidence/source-policy-scan.json) |
| Semgrep | Workflow đã cấu hình; chưa chạy local/Actions | [.semgrep.yml](../.semgrep.yml), [CI](../.github/workflows/ci.yml) |
| Manual AI review + regression | Auth/config/origin/body-limit/error-redaction/XSS | server/tests/security.test.ts, E2E |

Mỗi package finding không đồng nghĩa một lỗ hổng độc lập: nhiều package cùng dẫn
tới một advisory bắc cầu. Scan cục bộ ba pattern không thay thế Semgrep.
Không có kết quả Semgrep sạch để báo cáo.

## 2. Threat model
Public đọc các task demo; người giữ board token được ghi mọi task. Không có
tài khoản, ownerId, phân quyền từng cá nhân hoặc private board. Vì vậy không dùng
tên thật/PII/tài liệu mật, kể cả khi người ngoài không ghi được.
CORS điều khiển trình duyệt, không phải cơ chế xác thực API.

## 3. Các sửa đổi tại nguyên nhân

### SEC-01 — Quyền ghi không được bảo vệ nếu public bản M1
- Trước: mọi POST/PUT/DELETE hợp lệ đều ghi DB, mô hình chỉ phù hợp localhost.
- Sau: production yêu cầu WRITE_TOKEN ≥32 ký tự; kiểm tra Bearer ở server với
  timingSafeEqual trước mọi write. Không đặt token trong VITE_* hoặc localStorage.
- Tác động: người ngoài không thể sửa/xóa bảng chỉ bằng gọi endpoint không có token.
- Regression: public GET 200; POST thiếu/sai token 401 và DB không đổi; PUT/DELETE
  người không có token bị chặn; token đúng thực hiện toàn luồng.
- Giới hạn: token chia sẻ không xác định danh tính hoặc ownership. Token bị lộ
  cho phép sửa mọi task; phải rotate trong hosting settings.
- File: server/src/config.ts, app.ts; client nhập token qua password field.

### SEC-02 — Log nội dung lỗi có thể chứa dữ liệu nhạy cảm
Trước: `console.error(..., error.message)` có thể in nội dung lời gọi Prisma
hoặc giá trị người dùng. Sau: JSON log chỉ có event/requestId và stack frames,
loại phần error message; access log không có body/header/query.
Client nhận lỗi generic cùng requestId cho 500/503.
Regression tiêm lỗi test chứa marker nhạy cảm, assert marker không xuất hiện
trong response/log; không dùng hoặc đọc secret thật.
File: server/src/app.ts; server/tests/security.test.ts.

### SEC-03 — Vite dev-server dependency có advisory high
- Trước: Vite 6.4.1, audit ghi path traversal/arbitrary file read và các advisory
  Windows/launch-editor.
- Sau: pin Vite 6.4.6 ở cả ba frontend workspaces, cập nhật lockfile, build/E2E lại.
- Scan lại: không còn Vite trong audit-after.
- Mức phơi nhiễm: dev server vẫn bind loopback; public frontend phải phục vụ dist,
  không chạy Vite dev trên Internet. Không khẳng định đã từng bị khai thác.

### SEC-04 — Test/process toolchain và validation dependency lỗi thời
- Vitest 3.2.4 → 4.1.12; concurrently 9.2.1 → 9.2.5;
  typescript-eslint 8.48.1 → 8.74.0; zod 3.25.76 → 4.6.7.
- Đổi zod option required_error sang error của v4; giữ mọi contract API.
- Audit không còn các mục Vitest/tinypool/shell-quote/minimatch/zod cũ.
- Reachability khác nhau: UI server Vitest không được bật trong quy trình này;
  test worker và công cụ CLI vẫn là dependency cần theo dõi. Zod schema dự án
  chỉ nhận scalar, không nhận collection không giới hạn như advisory mô tả.
- Regression: build strict, unit/API và browser suite; không hạ mức assert để pass.

## 4. Triage còn mở
| Finding | Severity | Quyết định | Lý do / hành động |
|---|---|---|---|
| Prisma CLI / @prisma/config / effect / deepmerge-ts | High (4 package entries) | Open — chấp nhận tạm ở toolchain | Audit đề xuất nâng Prisma major 7; giữ v6 cho lab. Không gọi các cấu trúc input từ user vào các API lỗi; cần nhánh nâng major và kiểm tra lại |
| CORS thiếu allowlist rõ ràng ở M1 | Defense in depth | Đã thêm exact-origin allowlist | Không gọi đây là bypass đã khai thác; auth vẫn là gate write |
| XSS từ title | Không thấy lỗ hổng trong code hiện tại | Render text + regression | React không dùng dangerouslySetInnerHTML; payload xuất hiện như chữ |
| Ownership/password hashing | N/A theo mô hình chia sẻ | Chưa có user auth | Không tự thêm ownerId giả rồi nhận đã có phân quyền cá nhân |
| Flooding / quota / shared-key identity | Giới hạn còn lại | Backlog trước dùng thực | Cần rate limit ở edge và auth riêng nếu dùng ngoài lớp |

## 5. Prompt injection
Nguồn nguy cơ: README/issue/trang web/tool output có thể chèn yêu cầu đọc .env,
chạy lệnh hoặc gửi dữ liệu. Nội dung đó là dữ liệu ngoài, không tự thành chỉ thị.
Quy tắc đã thêm ở CLAUDE.md; không chạy yêu cầu từ fixture độc hại hoặc đọc secrets.
Trong phiên này chỉ phân tích mô hình tấn công; chưa có instructor-led live demo,
transcript bị chặn hay so sánh auto-accept/bypass để kết luận.

## 6. Prevention
CI gate audit runtime high và Semgrep; full toolchain audit được giữ làm artifact
với cảnh báo đang mở. Header chống sniff/frame, giới hạn JSON 16KB, strict zod và
Prisma parameterized query tiếp tục áp dụng. Config production fail closed.
Chưa có Actions URL/merged PR; xem [hướng dẫn phát hành](runbook.md).
