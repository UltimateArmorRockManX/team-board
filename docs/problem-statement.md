# Problem Statement — Team Board (M0)

## Nhóm
Tên nhóm, họ tên, MSSV và giảng viên: chưa cung cấp. Đây là đề tài đề xuất, chờ nhóm/giảng viên duyệt.

| Vai trò khởi đầu | Người phụ trách |
|---|---|
| Product/Spec owner | Chưa phân công |
| Tech lead | Chưa phân công |
| QA/Test lead | Chưa phân công |
| Security & DevOps lead | Chưa phân công |
| Reviewer | Thành viên thứ 5 hoặc một thành viên kiêm nhiệm |

## 1. Người dùng
Nhóm 4–5 sinh viên cùng thực hiện bài tập dự án môn học, cần theo dõi việc cần làm trước buổi báo cáo.

## 2. Vấn đề
Giả thuyết cần kiểm chứng: giao việc qua tin nhắn khiến thông tin trôi, thiếu người phụ trách và khó tổng hợp tiến độ. Chưa phỏng vấn người dùng; không coi đây là dữ liệu khảo sát.

## 3. Giải pháp
Team Board hiển thị ba cột To do / Doing / Done. Nhóm tạo công việc, ghi người phụ trách, chỉnh sửa, chuyển trạng thái và xóa khi xác nhận. Session 1 lưu trên trình duyệt; session 2 lưu bằng API và SQLite.

## 4. Vì sao phù hợp
Phạm vi nhỏ, có luồng CRUD rõ ràng, phù hợp thực hành xuyên suốt khóa. Có thể mở rộng lọc và hạn hoàn thành sau khi xác nhận nhu cầu. Chưa có cơ sở kết luận khả năng thương mại.

## 5. Luồng chính
Mở bảng → nhập tiêu đề/người phụ trách → thêm → thực hiện và chuyển trạng thái → cập nhật hoặc xác nhận xóa.

## 6. Rủi ro và câu hỏi
- Cần hỏi ít nhất 3 bạn: hiện đang giao việc ở đâu, lần gần nhất bỏ sót việc, trường dữ liệu nào thực sự cần?
- Không đăng nhập ở M1: mọi người dùng chung dữ liệu, chỉ chạy localhost với dữ liệu mẫu.
- Chưa có GitHub repo, thành viên và branch protection; xem hướng dẫn Git.
- Cần giảng viên xác nhận đề tài và nhóm thống nhất phạm vi sản phẩm.
