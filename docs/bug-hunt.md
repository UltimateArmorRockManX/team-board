# Session 8 — Bug hunt trên bản sao

Nguồn gốc: Instructor/demos/bug-hunt; chỉ copy app/store/basic tests sang
session08/bug-hunt. Không sửa bộ demo của giảng viên.

## Test đỏ và xanh
Đã viết 5 regression tests trước sửa. [Output đỏ](evidence/session08-red.txt):
**5/5 failed**. Giữ 3 baseline tests, rồi sửa nguyên nhân trên bản sao.
Chạy xanh qua root Vitest; số liệu cuối ở [verification](evidence/verification.md).

| Bug | Reproduce | Isolate / giả thuyết | Fix | Regression |
|---|---|---|---|---|
| 1. Mất task đầu trang | GET page=1&limit=3 | start=page*limit đếm sai từ 1 | (page-1)*limit; kiểm tra page/limit | IDs trang 1 [1,2,3], trang 2 [4,5,6] |
| 2. Search thiếu Write | q=write&limit=20 | includes phân biệt hoa/thường | lowercase cả title và query; trim query | Hai title chứa write được trả về |
| 3. done=false sai | Một task done; GET done=false | Boolean('false') là true | Parse chuỗi chính xác true/false; reject giá trị khác | 6 unfinished, 1 finished |
| 4. Xóa task người khác | User 2 DELETE task 1 của user 1 | DELETE thiếu owner check | Kiểm owner trước splice | User 2 trả 403, task còn; owner trả 204 |
| 5. Tags bị dùng chung | Tạo urgent rồi tạo không tags | Mutate DEFAULT_TASK, shallow-copy vẫn giữ tags reference | Tạo object và tags array mới mỗi lần | Task khác không có urgent; caller tags không bị mutate |

Fake X-User-Id chỉ dành cho bài tập, không chuyển sang auth production.
Các fix ngoài 5 bug: reject pagination không hợp lệ và done query sai, nhằm tránh
thêm trạng thái không xác định trong cùng vùng code.

## Giả thuyết sai thật đã gặp trong phiên
Ở test deadline, lần đầu thấy DB count=1 sau input bị từ chối có thể dẫn tới kết
luận API vẫn ghi dữ liệu. Source cho thấy body strict đã chặn trước write.
Chạy các file tuần tự loại lỗi: nguyên nhân là beforeEach file khác đang dùng
cùng test.db. Đây là lỗi harness, không phải một trong 5 bug được seed.

Trong MCP, công cụ đã trả found=true nhưng script kết luận fail do kiểm tra chuỗi
JSON bị escape. Sửa cách đọc text content; không sửa UI để “chữa” lỗi tool output.

## Thời gian và giới hạn
Không đo độc lập thời gian từng bug khi làm tuần tự nhiều việc cùng phiên; ghi N/A
thay vì đoán số phút. Các giả thuyết của 5 seeded bugs đều được đối chiếu với source;
không bịa thêm một “first guess sai” riêng cho bug hunt nếu không có log.
Chưa có pair-review hoặc điểm bugs-found trong lớp.
