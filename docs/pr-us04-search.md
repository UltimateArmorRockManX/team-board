# PR chuẩn bị — US-04 tìm tiêu đề
Trạng thái: bản mô tả để người học mở PR, chưa có merge.

Bổ sung ô tìm kiếm trim, không phân biệt hoa/thường, kết hợp AND với bộ lọc người
phụ trách. Xóa truy vấn giữ lại owner hiện chọn. Không gọi API hoặc thay task khi lọc.

Files: `client/src/board.ts`, toolbar `client/src/app.tsx`, unit và E2E.
Kiểm tra “  PrD  ”, không kết quả, xóa query, reset, phối hợp Lan/Minh.
Tìm kiếm giữ dấu tiếng Việt: “kiem” không tự khớp “kiểm”; đây là hành vi đã chọn.

Chưa có reviewer khác tác giả, comment GitHub hoặc status check thật.
Không tạo lại lịch sử commit để giả lập hai PR đã làm tuần tự.
