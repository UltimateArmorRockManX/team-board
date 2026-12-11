# Final Report — Team Board
Course 4: The Modern AI Software Developer. Ngày chuẩn bị: 02–03/12/2026 (Asia/Bangkok).
Bản chuẩn bị trong một phiên tăng tốc bằng Codex. Tên nhóm/thành viên chưa được cung cấp.
Phạm vi: sản phẩm local + hồ sơ S1–10; chưa có public deployment hoặc xác nhận nộp M4.

## 1. Problem & users
Team Board hướng tới nhóm 4–5 sinh viên cần theo dõi task, người phụ trách, trạng
thái và hạn. Vấn đề dự kiến: công việc phân tán trong chat làm khó tổng hợp.
Chưa phỏng vấn/khảo sát; do đó đây là giả thuyết sản phẩm, chưa phải nhu cầu đã
được người dùng xác nhận. [Problem statement](problem-statement.md).

## 2. Solution
Đã triển khai năm Must stories trong [PRD](PRD.md): CRUD, chuyển To do/Doing/Done,
lọc người phụ trách, tìm tiêu đề, deadline và nhãn quá hạn; thêm sort theo hạn.
Tìm kiếm trim và không phân biệt hoa/thường, kết hợp AND với owner.
Không hạn được xếp cuối; cùng hạn ưu tiên id mới. Hoàn thành task bỏ nhãn Quá hạn.

Luồng chính: thêm task có hạn → chuyển Doing → reload → lọc/search/sort → Done →
sửa/xóa có xác nhận. Dữ liệu lưu DB thật, lỗi không làm mất draft.
[Ảnh main flow](evidence/session10-main-flow.png), [mobile](evidence/session06-mobile.png).
Hai app Session 1 giữ lại để so sánh prompt vague và structured.

## 3. Architecture và quyết định
Local: Browser → React/Vite (5173) → /api proxy → Express (3001) → Prisma → SQLite.
Production đã chuẩn bị: static React/Vercel → Express/Render → PostgreSQL.
Client không truy cập DB; server là nơi quyết định validation và quyền ghi.

Deadline dùng ISO date-only string, tránh dịch UTC khi hiển thị. API strict zod,
body 16KB, id kiểm tra dạng/số; raw SQL chỉ dùng template parameterized cho health.
Filter/sort là hàm thuần, không mutate state. Hai provider có schema/migration tree
riêng, generate Prisma Client theo môi trường; không chạy migration SQLite lên PG.
Giới hạn: last-write-wins, chưa private board/realtime/pagination/user accounts.

## 4. AI-native workflow
Session 1 so sánh hai biến thể prompt trên cùng đề tài. Session 2 dùng PRD và
CLAUDE.md làm context lâu dài. Session 3 phát triển theo plan/build/verify và chuẩn
bị hai mô tả PR độc lập; chưa có PR merge/reviewer thật.

Session 4 agent viết test deadline trước source và lưu red output: 4 failed/33.
Đây không phải test người học đã tự viết/commit theo lab. Sau implementation,
test chạy xanh. Session 5 có command tối đa ba vòng sửa nguồn và reviewer chỉ đọc;
Claude CLI chưa có trên máy, nên chưa khẳng định các extension đã được nạp.
Playwright MCP đã chạy qua JSON-RPC thật để thao tác UI/sort và chụp ảnh.

Lỗi agent/harness đáng chú ý: test DB race tạo hiện tượng mất task; nhầm chuỗi JSON
escaped làm MCP flow đã tạo task bị báo fail; nhãn select bao cả option làm locator
exact không tìm thấy. Các lỗi được sửa bằng kiểm tra source/output thực.
[Automations](automations.md), [agent log](../logs/agent-worklog.md).

## 5. Quality, security và review
Kết quả local cuối: 47 API/config/security tests, 15 unit/React tests và 8 bug-hunt
tests = **70 tests**, cộng **8 E2E**; build và lint đạt.
Deadline và 5 seeded bugs có red→green output; DB test/E2E/drill tách khỏi dev.
axe desktop ghi 0 violations, 23 passes, 1 incomplete. Layout 375px và visible
focus đã kiểm tra browser; chưa có Lighthouse score hoặc screen-reader study.
Một lượt 50 task trên localhost tải/render trong 261.95ms; chưa suy rộng production.

Audit trước: 18 package findings (4 critical/6 high/8 moderate). Sau sửa dependency:
còn 4 high thuộc Prisma CLI toolchain; audit runtime 0. Có token write phía server,
production config fail closed, exact-origin CORS, generic errors/requestId và log
không body/header/query/error message nhạy cảm.
[Security report](security-report.md) ghi reachability và risk còn mở.

CI YAML có quality/security/PostgreSQL, chưa có Actions run. Review comparison đã
chuẩn bị protocol và các quan sát self-review, nhưng chưa có dữ liệu human-vs-AI
độc lập; không tính precision/overlap giả. [Review](review-comparison.md).

## 6. Deployment & operations
Public URL: chưa có. PostgreSQL schema validate và production build đạt local;
migration/smoke trên PostgreSQL thật còn chờ CI/hosting.
[Runbook](runbook.md) nêu config, build/start, deploy, rollback và triage.
[Postmortem](postmortem-drill.md) dựa trên drill local thật: 23:37:10.236 baseline
healthy, .599 phát hiện DB 503, .948 phục hồi 200, .979 create/delete xác nhận.
Đây là script agent inject lỗi, chưa phải production drill của giảng viên.

## 7. Team contribution
| Chủ thể | Phần việc xác nhận được | PR/review |
|---|---|---|
| Codex trong phiên chuẩn bị | Implement, chạy kiểm tra, viết tài liệu/artifact | Không có PR GitHub |
| Thành viên nhóm | Chưa cung cấp tên/hoạt động | Chưa có bằng chứng |

Log agent không thay log cá nhân/peer evaluation. Người học cần đọc, tự kiểm tra,
chứng minh hiểu code, bổ sung đóng góp thật và review người khác trước khi nộp.

## 8. Lessons learned & next steps
Spec cụ thể giúp đánh giá output, nhưng test cần đúng oracle và harness riêng.
File cấu hình không thay hoạt động thực: CI cần run, deploy cần URL, review cần
reviewer và số liệu độc lập. Hoàn tất phần mềm local trong một phiên không thay
10 buổi thực hành nhóm.

Tiếp theo: xác minh nhu cầu với nhóm thật; hoàn tất Git/CI/deploy; đo và sửa theo
feedback; nếu dùng thật, thêm user auth/private board/version conflict/rate limit.
Tiềm năng EXE101 chỉ là hướng nghiên cứu, chưa có traction/revenue.
[Checklist phần cần hoàn tất](submission-checklist.md).
