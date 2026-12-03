# Session 3 — Plan → Build → Verify

## Mục tiêu và phạm vi
Hoàn thành US-03 (lọc assignee) và US-04 (tìm tiêu đề) trong Team Board.
Cả hai chỉ là phép chọn trên dữ liệu GET hiện có, không cần sửa schema/API.

## Kế hoạch đã thực hiện
1. Tách kiểu Task và hàm `visibleTasks` sang `client/src/board.ts`.
2. Filter theo người phụ trách, search trim + lowercase; áp dụng đồng thời.
3. Dùng cùng kết quả cho thẻ, số đếm và empty state.
4. Bổ sung unit test và browser test; giữ CRUD/trạng thái còn hoạt động.
5. Soạn hai mô tả PR độc lập để người học có thể review từng story.

Điều chỉnh sau review: sentinel “*” va chạm tên assignee hợp lệ. Đổi state filter
sang `string | null` và encode option bằng JSON. Đây là thay đổi có regression
test, không chỉ góp ý về phong cách.

## Prompt có thể tái sử dụng
> Đọc PRD US-03/04 và CLAUDE.md. Triển khai lọc và tìm kiếm trên client,
> không thay API/schema. Nêu kế hoạch, giữ dữ liệu gốc bất biến, xử lý trường hợp
> trống/reset, rồi kiểm tra từng acceptance criterion.

## Ma trận nghiệm thu
| AC | Cách kiểm tra |
|---|---|
| Chỉ task của người được chọn | Unit owner exact; E2E Lan/Minh |
| Số đếm đúng tập lọc | Cột map từ cùng biến visible |
| Reset không thay DB | Unit input array unchanged; UI reset |
| Search không phân biệt hoa/thường | Unit “  PrD  ” |
| Search kết hợp owner | Unit AND; browser flow |
| Xóa query giữ owner | Unit + E2E |

## Review và bài học
Đọc diff phải kiểm tra dữ liệu biên: giá trị điều khiển không nên dùng lại một chuỗi
người dùng có thể nhập. Lọc/tìm kiếm không cần gọi API mới cho tập dữ liệu nhỏ.

Tài liệu PR: [US-03](pr-us03-filter.md), [US-04](pr-us04-search.md).
Nhật ký thật: [agent worklog](../logs/agent-worklog.md).
Chưa có PR đã merge, hai comment từ người thật hoặc log cá nhân từng thành viên.

## Exit ticket tham khảo
Tôi thay điều kiện `assignee === '*'` bằng `assignee === null` vì dấu sao cũng là
tên assignee hợp lệ, khiến bộ lọc trả nhầm toàn bộ task.
Người học cần giải thích lại bằng hiểu biết của mình khi nộp.
