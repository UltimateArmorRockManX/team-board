# PR chuẩn bị — US-03 lọc người phụ trách
Trạng thái: nội dung sẵn để review, chưa có PR/merge thật.

## Vấn đề và hành vi
Bảng chỉ cho xem toàn bộ task. Bộ lọc mới cho chọn một người hoặc chưa phân công;
ba cột và số đếm cùng dùng một tập dữ liệu đã lọc. Đặt lại khôi phục toàn bộ.

## Phạm vi review
`client/src/board.ts`, state/filter trong `client/src/app.tsx`, test US-03.
Giá trị “Tất cả” dùng null; tên người dùng được JSON encode trong option để tên
`*` hoặc `null` không va chạm giá trị điều khiển.

## Acceptance criteria
- Chọn Lan: chỉ Lan; số đếm bằng số thẻ đang hiện.
- Chọn tất cả: mọi task trở lại; API/DB không thay đổi.
- Chưa phân công: lọc chuỗi rỗng.
- Không khớp: thông báo trống, không phải lỗi.

## Validation
Unit test lọc/reset/không sửa mảng; regression literal star; E2E kết hợp tìm kiếm.
Xem kết quả cuối tại [verification](evidence/verification.md).

## Dành cho reviewer thật
Đọc từng dòng và đặt một câu hỏi về sentinel, một đề xuất về empty state.
Đây là gợi ý tiêu chí; chưa phải comment đã có người gửi.
