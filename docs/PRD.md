# PRD — Team Board v1

Ngày soạn: 02/12/2026. Phạm vi hiện tại: M1. Chủ sản phẩm: chưa phân công.

## 1. Mục tiêu
Giúp nhóm sinh viên xem và cập nhật tiến độ bài tập trên một bảng công việc. Giả thuyết giá trị chưa được khảo sát; không tự nhận đã có người dùng thực.

## 2. Người dùng và quyền
M1 chỉ có người dùng cục bộ không đăng nhập, cùng quyền đọc/ghi mọi task. Chưa có Member/Admin hay quyền sở hữu. Không dùng với dữ liệu cá nhân hoặc mở công khai.

## 3. User stories

### US-01 (Must) — Quản lý CRUD công việc — đã triển khai M1
Là thành viên nhóm, tôi muốn tạo/xem/sửa/xóa công việc để bảng phản ánh công việc thực tế.
- Given bảng đang mở, When thêm tiêu đề hợp lệ và assignee tùy chọn, Then API trả 201 và task xuất hiện với id, ngày tạo, trạng thái todo.
- Given tiêu đề trống/toàn khoảng trắng hoặc dài 81 ký tự, When gửi form, Then hiện lỗi và không gửi POST/PUT; nếu gọi API trực tiếp thì trả 400 `{ "error": "..." }`, DB không đổi.
- Given task tồn tại, When lưu tiêu đề/assignee mới, Then API trả 200, GET trả dữ liệu mới và giữ nguyên createdAt.
- Given task tồn tại, When xác nhận xóa, Then API trả 204, task biến mất và GET theo id trả 404; hủy xác nhận thì dữ liệu giữ nguyên.
- Given id sai định dạng, When gọi GET/PUT/DELETE, Then trả 400; id hợp lệ không tồn tại trả 404.

### US-02 (Must) — Chuyển trạng thái — đã triển khai M1
Là thành viên, tôi muốn chuyển task giữa ba cột để thấy tiến độ.
- Given task todo, When chọn doing hoặc done, Then task chuyển sang đúng cột và GET trả trạng thái mới.
- Given trạng thái đã lưu, When tải lại trang, Then giữ trạng thái từ SQLite.
- Given yêu cầu status ngoài todo/doing/done, When gọi API, Then trả 400 và không cập nhật DB.

### US-03 (Must) — Lọc theo người phụ trách — kế hoạch Session 3
Là trưởng nhóm, tôi muốn lọc công việc để xem phần việc mỗi người.
- Given có task của Lan và Minh, When chọn Lan, Then chỉ task của Lan xuất hiện và số đếm mỗi cột phản ánh tập đang lọc.
- Given đang lọc, When chọn Tất cả, Then hiện lại mọi task mà không thay đổi dữ liệu.
- Given không có task phù hợp, When áp dụng bộ lọc, Then hiển thị trạng thái trống và không báo lỗi.

### US-04 (Must) — Tìm kiếm tiêu đề — kế hoạch Session 3
Là thành viên, tôi muốn tìm nhanh công việc trong bảng.
- Given có task “Write PRD”, When nhập “prd”, Then task được tìm thấy không phân biệt hoa/thường.
- Given truy vấn không có kết quả, When tìm kiếm, Then hiện thông báo không có kết quả.
- Given đã tìm kiếm, When xóa truy vấn, Then hiện lại toàn bộ task hoặc tập đang lọc theo assignee.

### US-05 (Must) — Hạn hoàn thành — kế hoạch Session 4, test-first
Là thành viên, tôi muốn ghi hạn để ưu tiên công việc.
- Given form tạo/sửa, When chọn ngày ISO YYYY-MM-DD hợp lệ hoặc để trống, Then lưu ngày hoặc null và hiển thị lại đúng ngày, không lệch múi giờ.
- Given task chưa done có hạn trước ngày hiện tại, When mở bảng, Then có nhãn Quá hạn; task done không có nhãn này.
- Given ngày không tồn tại như 2026-02-30, When gọi API, Then trả 400 và DB không đổi.

### MoSCoW còn lại
Should: sắp xếp theo hạn (Feature 4, Session 5), trạng thái tải/lỗi rõ ràng (cơ bản đã có).
Could: thống kê số task theo trạng thái; xuất dữ liệu JSON.
Won't trong khóa: thanh toán, AI tự giao việc, chat, thông báo email, ứng dụng mobile native, nhiều tổ chức.

## 4. Data model
| Entity | Trường | Quy tắc |
|---|---|---|
| Task | id: Int | Tăng tự động, không nhận từ body |
| Task | title: String | trim, 1–80 ký tự theo JS string.length |
| Task | assignee: String | trim, 0–60 ký tự, mặc định chuỗi rỗng |
| Task | status: String | todo / doing / done; zod kiểm tra trên API |
| Task | createdAt: DateTime | Server tạo, client chỉ đọc |

dueDate chưa có trong schema M1; sẽ migration ở US-05. Status trong SQLite là String, ràng buộc enum hiện nằm ở API.

## 5. Màn hình và API
Một trang: header, form thêm/sửa, tổng số task, ba cột và các thẻ. Mọi thay đổi dùng API rồi tải lại dữ liệu; không cập nhật lạc quan.

| Method | Path | Kết quả |
|---|---|---|
| GET | /api/tasks | 200 array, id giảm dần |
| GET | /api/tasks/:id | 200 task / 400 / 404 |
| POST | /api/tasks | 201 task / 400 |
| PUT | /api/tasks/:id | 200 task / 400 / 404 |
| DELETE | /api/tasks/:id | 204 / 400 / 404 |
| GET | /health | 200 khi truy vấn DB thành công, 503 khi lỗi |

POST/PUT nhận `{title, assignee?, status?}`; PUT thay toàn bộ trường chỉnh sửa, thiếu assignee/status sẽ dùng mặc định. Lỗi API trả `{error: string}`, không trả stack trace. Body lạ bị từ chối; JSON sai trả 400, body quá 16KB trả 413.

## 6. Phi chức năng và cách đo
- Build TypeScript strict và lint phải đạt trước bàn giao.
- Kiểm tra layout 375px: không cuộn ngang, form và thao tác task vẫn dùng được (chưa xác nhận cho đến khi chạy test tương ứng).
- Mục tiêu tải 50 task dưới 1 giây localhost: cần đo; chưa có số liệu để kết luận đạt.
- Task tồn tại sau reload; xác minh bằng E2E và truy vấn SQLite trong test API.

## 7. Ngoài phạm vi M1
Đăng nhập, phân quyền theo chủ task, deployment, đồng bộ realtime, drag/drop, deadline, lọc và tìm kiếm. Các mục kế hoạch chưa được coi là hoàn thành.

## 8. Ràng buộc
React + Vite + TypeScript; Express + TypeScript; Prisma 6 + SQLite; zod; npm workspaces. Không UI library, không API trả phí. Chỉ sửa trong workspace. Mọi lệnh Git do người học tự chạy.

## 9. Câu hỏi còn mở
Tên nhóm/thành viên, giảng viên duyệt đề tài, phản hồi người dùng thực, yêu cầu đăng nhập trước khi deploy. Trước public deployment phải quyết định rõ phạm vi chia sẻ và quyền sửa dữ liệu.
