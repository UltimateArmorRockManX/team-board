# Session 4 — Testing with AI

## Test-first đã thực hiện
Agent viết `server/tests/deadlines.test.ts` trước khi thêm dueDate vào schema/API.
Lần chạy đỏ sạch ghi nhận **4 failed, 29 passed / 33**:
tạo deadline, mặc định null, leap day/clear và giữ dữ liệu khi update sai.
[Output đỏ](evidence/session04-red.txt) được giữ nguyên.
Các case ngày sai đã pass từ đầu vì API cũ từ chối trường lạ; riêng việc chúng
pass không chứng minh API đã hỗ trợ deadline.

Sau đó mới thêm migration nullable string, validation ngày thực và UI ngày.
[Output xanh](evidence/session04-green.txt) là lần chạy sau triển khai.
Đây là test-first do agent thực hiện trong một phiên; chưa đáp ứng phần lab
“người học tự viết/commit test đỏ” và chưa có lịch sử Git TDD.

## Chiến lược
| Lớp | Phạm vi |
|---|---|
| Unit thuần | Lọc/search/sort/overdue/local date; không mock hàm đang kiểm tra |
| React component | Validation không gửi request; giữ draft và báo lỗi khi API từ chối |
| API + SQLite thật | CRUD, validation, date-only, quyền ghi, CORS, health/errors |
| Bug hunt trên bản sao | 5 regression + 3 baseline |
| Playwright | CRUD xuyên UI/API/DB, filter/date, responsive/a11y, MCP và backup video |
| CI PostgreSQL | Schema/migration/smoke production; chờ Actions thực thi |

`test.db`, `e2e.db`, `drill.db` tách khỏi dev.db. API test chạy file tuần tự để
beforeEach xóa dữ liệu không đụng file test khác. E2E reset chỉ chấp nhận đúng e2e.db.

## Weak-test hunt
Baseline bug-hunt “lists tasks” chỉ assert HTTP 200 và array: sai trang đầu vẫn pass.
Thêm assertion page 1 = ids [1,2,3], page 2 = [4,5,6] và total đúng trong regression;
giữ baseline để thấy khác biệt giữa smoke test và acceptance test.

## CI
[workflow](../.github/workflows/ci.yml) có quality, security và PostgreSQL.
Quality chạy clean install → migrate → lint/build → unit/API → E2E.
Security gate audit runtime mức high và Semgrep. Full audit toolchain có 4 high
đã ghi nhận nên được upload riêng, không được mô tả là đã sạch toàn bộ.
Chưa có GitHub Actions run hoặc required branch checks.

## Exit ticket tham khảo
Một test “status is defined” có thể pass ngay cả khi server trả 500. Cần assert
status cụ thể, body đúng và DB không đổi trong trường hợp từ chối input.
