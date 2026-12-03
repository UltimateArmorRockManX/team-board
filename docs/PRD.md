# PRD — Team Board v1
Cập nhật: 02/12/2026 (Asia/Bangkok). Phạm vi triển khai local: M2 + phần kỹ thuật M3.
M3/M4 chưa được xác nhận vì chưa có public URL và hoạt động nhóm thật.

## 1. Vấn đề, người dùng, giá trị
Nhóm 4–5 sinh viên cần biết việc gì, ai phụ trách, đang ở bước nào và khi nào đến
hạn. Giả thuyết công việc phân tán trong chat chưa được kiểm chứng bằng phỏng vấn.
Giải pháp: một bảng ba trạng thái, thêm/sửa nhanh, lọc/search và deadline.

## 2. Quyền và mô hình chia sẻ
Local mặc định bind loopback, không token. Production public-read và shared-token-write:
ai cũng xem mọi task; ai giữ token được sửa mọi task. Chưa có user account,
ownership hoặc private board. Chỉ dùng dữ liệu demo, không PII.
Token cấu hình ở server, nhập vào UI và giữ trong RAM của tab; không VITE_*,
không URL/localStorage. Production thiếu DB PostgreSQL/origin/token phải fail.

## 3. User stories và acceptance criteria

### US-01 (Must) — CRUD — đã triển khai
- Given bảng mở, When thêm title hợp lệ và assignee tùy chọn, Then API trả 201,
  task có id, ngày tạo, status todo và xuất hiện trong bảng.
- Given title rỗng/whitespace/81 ký tự, When gửi form, Then báo lỗi, không gửi write;
  API gọi trực tiếp trả 400 và DB không đổi.
- Given task tồn tại, When sửa title/assignee, Then GET trả dữ liệu mới, createdAt giữ nguyên.
- Given task tồn tại, When hủy xác nhận xóa, Then task còn; xác nhận thì API 204,
  task biến mất và GET detail 404.
- Given id sai, When đọc/sửa/xóa, Then 400; id đúng nhưng không tồn tại trả 404.

### US-02 (Must) — Trạng thái — đã triển khai
- Given task todo, When chọn doing/done, Then task chuyển đúng cột và API lưu status.
- Given đã chuyển status, When reload, Then status còn nguyên.
- Given status ngoài enum, When gọi API, Then 400, dữ liệu không đổi.
- Given task có deadline, When đổi status, Then deadline giữ nguyên.

### US-03 (Must) — Lọc người phụ trách — đã triển khai Session 3
- Given có task Lan/Minh, When chọn Lan, Then chỉ task Lan và count cột đúng tập lọc.
- Given đang lọc, When chọn Tất cả hoặc Đặt lại, Then mọi task hiện lại, DB không đổi.
- Given assignee trống, When chọn Chưa phân công, Then chỉ task chưa giao người.
- Given tên assignee là *, When chọn tên đó, Then chỉ task của * (không nhầm Tất cả).
- Given không khớp, When áp dụng filter/search, Then thông báo trống, không báo lỗi API.

### US-04 (Must) — Tìm tiêu đề — đã triển khai Session 3
- Given “Write PRD”, When nhập “  prd  ”, Then khớp không phân biệt hoa/thường.
- Given owner đã chọn, When tìm, Then dùng điều kiện AND.
- Given không khớp, When tìm, Then hiện không có kết quả.
- Given đang search, When xóa query, Then giữ tập owner hiện chọn.
Không tự bỏ dấu tiếng Việt hoặc tìm trong assignee.

### US-05 (Must) — Deadline — đã triển khai Session 4
- Given form create/edit, When nhập ngày ISO hợp lệ hoặc để trống, Then lưu date-only
  hoặc null; hiển thị dd/mm/yyyy không dịch UTC.
- Given task chưa done và dueDate < ngày local hiện tại, When mở bảng, Then có badge
  Quá hạn. Đúng hôm nay hoặc đã done thì không có badge.
- Given ngày không tồn tại (2026-02-30) hoặc sai định dạng, When gọi API, Then 400,
  DB không đổi.
- Given task có hạn, When clear ngày và lưu, Then GET trả dueDate null.
- Given task cũ trước migration, When đọc, Then dueDate null.

### F4 (Should) — Sort theo hạn — đã triển khai Session 5
- Given nhiều deadline, When chọn Hạn gần nhất, Then ngày sớm trước.
- Given cùng ngày, Then id lớn hơn trước; task không hạn cuối cùng.
- Given đổi sort, Then không mutate dữ liệu gốc hoặc reset filter/search.

## 4. Data model
| Trường Task | Kiểu | Quy tắc |
|---|---|---|
| id | Int | Server tự tăng; không nhận từ body |
| title | String | Trim, 1–80 JS string.length |
| assignee | String | Trim, 0–60; mặc định rỗng |
| status | String | todo/doing/done; API validate, PostgreSQL có CHECK |
| createdAt | DateTime | Server tạo; client chỉ đọc |
| dueDate | String? | YYYY-MM-DD, năm 0001–9999, ngày thực; default null |

SQLite cho local/tests; PostgreSQL cho production có migration tree riêng.
Không tự chuyển dữ liệu local sang PostgreSQL trong deploy.

## 5. API và màn hình
| Method/path | Contract |
|---|---|
| GET /api/tasks | 200 array, id giảm dần |
| GET /api/tasks/:id | 200 / 400 / 404 |
| POST /api/tasks | 201 / 400 / 401 |
| PUT /api/tasks/:id | 200 / 400 / 401 / 404 |
| DELETE /api/tasks/:id | 204 / 400 / 401 / 404 |
| GET /health | 200 status/db ok hoặc 503 generic + requestId |
| OPTIONS API | 204 khi origin được chấp nhận |

Body strict: {title, assignee?, status?, dueDate?}. PUT thay toàn bộ editable fields:
thiếu assignee/status/dueDate dùng rỗng/todo/null. UI luôn gửi các giá trị cần giữ.
Unknown fields 400; JSON sai 400; JSON >16KB 413; unexpected error 500 generic.
Origin không trong allowlist trả 403. CORS không thay auth.
Màn hình gồm header, form, toolbar, ba cột, trạng thái loading/error/empty và quyền
chỉnh sửa. Không optimistic update.

## 6. Phi chức năng
- Build TS strict/lint/unit/API/browser phải đạt trước bàn giao.
- 375px không cuộn ngang, form và thao tác dùng được; keyboard có visible focus.
- Mục tiêu 50 task tải dưới 1 giây localhost: đo một lượt, output performance.json;
  không suy rộng latency production hoặc nhiều người dùng.
- Không mất task sau reload; SQLite test/E2E xác minh.
- Có requestId và JSON logs; không log token/body/query hoặc trả stack trace.
- axe tự động không thay full accessibility audit/Lighthouse.

## 7. MoSCoW và giới hạn
Must: US-01–05; Should: deadline sort, thông báo tải/lỗi; Could: export JSON/list view.
Won't trong khóa: thanh toán, AI tự giao việc, chat, email, native mobile,
nhiều tổ chức, drag/drop, realtime và phân quyền theo cá nhân.
Concurrency hiện last-write-wins; chưa pagination hoặc rate limit ứng dụng.

## 8. Câu hỏi mở
Tên nhóm/phân vai/duyệt đề tài; phản hồi người dùng; nhà cung cấp/tài khoản/URL;
review GitHub và branch protection; policy token rotation; có cần private read?
Chỉ đánh dấu các hoạt động này hoàn tất khi có bằng chứng thật.
