# MVP feedback và backlog
Không có dữ liệu phản hồi từ người dùng/nhóm khác trong phiên này.
Các mục dưới là **quan sát kỹ thuật của agent**, không phải khảo sát.

| ID | Quan sát | Quyết định | Minh chứng |
|---|---|---|---|
| UI-01 | Select có nhãn bao cả option, getByLabel exact không tìm được | Đã thêm aria-label | E2E kết hợp filter/sort đã đạt |
| UI-02 | Dùng * làm sentinel va chạm tên người dùng | Đã chuyển null + encode | Regression literal star |
| UI-03 | Focus sau save khi input còn disabled | Đã chuyển focus sau busy=false | E2E/logic refocus |
| LATER-01 | Bảng dài khi nhiều task trên mobile | Backlog: compact/list view hoặc pagination | Chưa khảo sát |
| LATER-02 | Nhiều người sửa cùng task có thể ghi đè | Backlog: version/optimistic locking | Hạn chế kiến trúc |
| LATER-03 | Public đọc được toàn bộ assignee/title | Chỉ dùng dữ liệu demo; auth theo user ở bản sau | Mô hình chia sẻ PRD |

Khi có người xem thật, thêm: người phản hồi (đồng ý ghi nhận), ngày, nguyên văn,
bước tái hiện, severity, quyết định, issue URL. Không biến bảng quan sát này thành
“3 feedback từ nhóm khác”.
