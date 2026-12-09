# Session 6 — UI và MVP checkpoint

## Thiết kế đã tích hợp
Chọn board ba cột để nhìn tiến độ. Form tạo/sửa ở trên, toolbar tìm/lọc/sort
ngay trước bảng; giữ luồng API thật. Không dùng mock data trong ứng dụng.

Biến thể A: bảng Kanban — dễ nhìn trạng thái, nhưng dài trên mobile.
Biến thể B: danh sách compact — ít chiều cao, nhưng phải đọc status từng hàng.
Bản [ui-variants.html](ui-variants.html) trình bày hai phương án từ cùng dữ liệu mẫu.
Chọn A theo tiêu chí nhìn toàn cảnh tiến độ và giữ mô hình ba trạng thái của PRD.
Không có bỏ phiếu nhóm; đây là quyết định kỹ thuật trong phiên chuẩn bị.

UI được tạo và chỉnh trực tiếp bằng Codex, chưa có phiên v0/Bolt/Lovable hay export
của các nền tảng đó. Nếu giảng viên bắt buộc đúng công cụ này, cần thực hiện bổ sung.

## Design system
[Token CSS](../client/src/styles/tokens.css): primary xanh đậm, accent xanh sáng,
neutral, semantic danger, hai mức heading, body/small và spacing 4–48px.
CSS dùng token cho màu/spacing. Form vẫn là React hiện có; không thay backend để
phù hợp dữ liệu mock của UI.

## Accessibility và responsive
| Kiểm tra | Minh chứng |
|---|---|
| 375px không tràn ngang | Browser assert scrollWidth <= innerWidth |
| Focus nhìn thấy | Tab tới skip link; outline khác none |
| Focus khi sửa | Nút Sửa đưa focus về Tiêu đề |
| Nhãn điều khiển | Input label; select toolbar có aria-label rõ ràng |
| Lỗi và trạng thái | role=alert và live region; không mất draft |
| Không dùng màu làm thông tin duy nhất | Badge Quá hạn có chữ; ba cột có tên |
| Kiểm tra WCAG tự động | axe: 0 violations, 23 passes, 1 incomplete ở desktop |

[Ảnh mobile](evidence/session06-mobile.png), [desktop](evidence/session06-desktop.png),
[axe JSON](evidence/accessibility.json). Chưa có Lighthouse score; axe không thay
cho score Lighthouse ≥90 hoặc kiểm tra người dùng screen reader thật.

## Kịch bản MVP 3 phút
0:00–0:30: nêu đối tượng nhóm sinh viên và giả thuyết công việc phân tán.
0:30–1:30: thêm task, assignee, ngày; chuyển Doing.
1:30–2:15: lọc assignee, search, sắp deadline; task quá hạn.
2:15–2:45: reload, chuyển Done, sửa/clear deadline.
2:45–3:00: giới hạn quyền chia sẻ và bước tiếp theo.

## Feedback cần thu trực tiếp
Hỏi người xem: “Bạn tìm task mình ở đâu?”, “Cách hiểu nhãn Quá hạn có rõ không?”,
“Thao tác nào khiến bạn chậm nhất?”. Ghi nguyên văn phản hồi, bước thao tác, mức
ảnh hưởng và quyết định sửa vào [feedback backlog](mvp-feedback.md).
Chưa có feedback nhóm khác hay issue GitHub thật. Vai trò nhóm chưa được cung cấp
nên chưa xác nhận đã xoay vòng.

## Exit ticket gợi ý
AI tạo UI nhanh khi có flow và tiêu chí rõ; người học vẫn phải kiểm tra nhãn, focus,
layout nhỏ và kết nối dữ liệu thật trước khi gọi là MVP.
