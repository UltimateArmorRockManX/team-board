# Lab 01 — Nghiên cứu hiệu quả prompt với Team Board

Ngày: 02/12/2026.

## 1. Mục tiêu
So sánh cách mô tả bài toán bằng prompt ngắn và prompt có cấu trúc Goal, Context, Constraints, Examples, Steps. Đánh giá hai bản ứng dụng bằng cùng năm yêu cầu và các kiểm tra có thể lặp lại.

## 2. Hai prompt so sánh

### Vague prompt
```text
make me a team task board app
```

### Structured prompt
```text
Goal: Build a Team Board web app for a small student project team.
Context: 4–5 students use one browser to track tasks. No login or backend yet.
Constraints:
- React + Vite + TypeScript; plain CSS, no UI library.
- At most 5 source files.
- Three columns: To do, Doing, Done.
- Task fields: unique id, title, optional assignee, createdAt, status.
- Trim titles and require 1–80 characters; show an error for invalid input.
- Persist tasks in localStorage and restore them on reload.
- Recover safely from malformed stored JSON; show storage write errors.
Example: { "title": "Write PRD draft", "assignee": "Lan", "status": "todo" }
Steps:
1. Describe the files and their responsibilities.
2. Implement the task form, board and status changes.
3. Give exact commands to run the app.
4. Verify empty title, 81-character title and page reload.
```

## 3. So sánh cách viết prompt cho cùng yêu cầu
Mỗi dòng là một yêu cầu trong quá trình phát triển Team Board. Hai cột bên phải đều là lời người dùng gửi cho agent: bản vague để agent tự suy đoán nhiều chi tiết; bản structured nêu ngắn gọn bối cảnh, phạm vi, ràng buộc và cách xác nhận hoàn thành. Các cặp prompt là ví dụ cách đặt yêu cầu, không phải nhật ký các lượt chạy.

| Question | Vague prompt | Structured prompt |
|---|---|---|
| Xây dựng Team Board | Làm cho tôi một app quản lý công việc nhóm. | Tạo Team Board cho nhóm 4–5 sinh viên bằng React, Vite và TypeScript, CSS thuần. Có ba cột To do/Doing/Done; thêm task và đổi trạng thái. Task gồm id, title bắt buộc 1–80 ký tự sau trim, assignee tùy chọn, createdAt. Lưu localStorage; không login/backend; tối đa 5 file nguồn. Nêu kế hoạch ngắn trước khi code và cung cấp lệnh chạy. |
| Kiểm tra dữ liệu nhập | Kiểm tra dữ liệu cho form giúp tôi. | Trong form thêm task, trim title và chỉ nhận 1–80 ký tự. Với title rỗng, hiện “Title is required”; quá dài, hiện lỗi giới hạn 80 ký tự. Giữ nội dung form khi lỗi và không tạo task. Kiểm tra chuỗi rỗng, toàn khoảng trắng, 80 và 81 ký tự. Giữ nguyên các chức năng khác. |
| Lưu dữ liệu | Cho app lưu được công việc. | Lưu danh sách task và status vào localStorage sau mỗi thay đổi thành công; đọc lại khi mở trang. Giữ id và createdAt khi chuyển trạng thái. Nếu JSON hỏng, mở bảng trống an toàn; nếu ghi thất bại, hiện lỗi và giữ form. Không thêm backend hay thư viện. Kiểm tra tạo → chuyển Doing → reload. |
| Xử lý lỗi mất task | Sửa lỗi mất công việc đi. | Bản hiện tại mất task sau khi reload: mở bảng → thêm “Viết PRD” → F5 → task biến mất. Mong muốn task và status còn nguyên. Kiểm tra luồng lưu/đọc dữ liệu, xác định nguyên nhân rồi sửa tối thiểu. Không đổi stack hoặc giao diện; kiểm thử lại đúng luồng trên. |
| Viết đặc tả sản phẩm | Viết PRD cho dự án này. | Đọc docs/problem-statement.md, soạn docs/PRD.md cho Team Board. Giữ 5 Must stories; mỗi story có ít nhất 2 tiêu chí Given/When/Then. Ghi data model Task, luồng chính, MoSCoW và out of scope. MVP tập trung CRUD và trạng thái; câu hỏi chưa rõ để ở mục Open questions, không tự thêm tính năng. |
| Xây dựng CRUD full-stack | Làm backend và nối với frontend. | Đọc docs/PRD.md và CLAUDE.md. Dùng npm workspaces client/server, React/Vite/TypeScript, Express, Prisma/SQLite và zod. Triển khai GET danh sách/chi tiết, POST, PUT, DELETE /api/tasks và UI CRUD theo US-01. Input sai trả 400 dạng {error:string}, task không tồn tại trả 404; xóa có xác nhận. Nêu kế hoạch trước khi code, kèm migration và lệnh chạy. |
| Kiểm thử ứng dụng | Test xem app có chạy không. | Kiểm tra luồng thêm → sửa → chuyển Doing → reload → hủy xóa → xác nhận xóa. Bổ sung case title rỗng, toàn khoảng trắng, 80/81 ký tự, id sai và task không tồn tại. API dùng SQLite test riêng, không đụng DB dev. Chạy build, lint và test; báo kết quả thực tế cùng lỗi còn lại. |

Prompt có cấu trúc không cần dài hoặc luôn chia đủ năm nhãn. Chỉ đưa thông tin liên quan đến nhiệm vụ hiện tại; với thay đổi nhỏ, nêu file/phạm vi, hành vi mong muốn và cách kiểm tra là đủ.

## 4. Prompt cải tiến từ thiếu sót của bản vague
```text
The board accepts empty titles and loses tasks after reload.
Keep the current stack and three-column layout. Make these changes only:
1. Trim titles; reject empty or over-80-character values with a visible error.
2. Add optional assignee and ISO createdAt.
3. Persist tasks and status changes in localStorage; restore on reload.
4. Handle malformed stored JSON and storage write failures.
Verify each behavior and report the checks actually performed.
```

Đây là prompt sửa đề xuất từ kết quả kiểm tra; không dùng để suy ra số lượt sửa đã thực hiện.

## 5. Kiểm tra và kết quả
Phần này ghi kết quả của hai bản ứng dụng; tách riêng với cách viết prompt ở mục 3. Năm tiêu chí đánh giá: ba cột/chuyển trạng thái, title hợp lệ, assignee, ngày tạo và lưu bền. Bản vague đạt 1/5; bản structured đạt 5/5. Cả hai dùng React 19.2.0, Vite 6.4.1 và TypeScript; mỗi app có 5 file tự viết trong thư mục, cùng dùng CSS ở client/src/style.css (không tính node_modules/dist).

| Thao tác | Vague | Structured |
|---|---|---|
| Thêm tiêu đề trống | Tạo task trống | Hiện Title is required |
| Nhập 81 ký tự | Không có kiểm tra giới hạn trong code | Hiện lỗi tối đa 80 ký tự |
| Thêm task và đổi trạng thái | Có | Có |
| Tải lại trang | Mất task | Giữ task và trạng thái |
| Lưu JSON hỏng rồi tải lại | Không áp dụng | Khởi tạo danh sách an toàn |

E2E xác nhận tiêu đề rỗng và mất dữ liệu ở bản vague; validation rỗng/81 ký tự, chuyển trạng thái, lưu bền và JSON hỏng ở bản structured. Việc thiếu giới hạn 80 ký tự ở bản vague được xác định từ mã nguồn. Source kiểm tra: e2e/board.spec.ts. [Ảnh structured](../docs/evidence/session01-structured.png).

## 6. Sai giả định và cách phát hiện
Sai giả định: lưu task trong React state là đủ. Tạo task rồi reload làm mất dữ liệu, cho thấy phải quy định rõ lưu bền trong prompt. Đây là lỗi về giả định yêu cầu; không phải lỗi cú pháp.

Trong quá trình triển khai còn có lỗi import App không khớp named export, khiến TypeScript báo TS2613. Đổi sang named import và build lại đã khắc phục. Bài học: luôn yêu cầu agent chạy kiểm tra thay vì chỉ mô tả code đã xong.

React được pin ở 19.2.0. Mã dùng useState, useEffect và createRoot; đối chiếu [tài liệu createRoot](https://react.dev/reference/react-dom/client/createRoot), không phát hiện API deprecated trong các API đang dùng.

## 7. Bài học về prompt
- Goal xác định sản phẩm; Context giới hạn đối tượng và cách sử dụng.
- Constraints kiểm soát stack, dữ liệu, validation và phạm vi file.
- Examples làm rõ hình dạng dữ liệu.
- Steps đưa kiểm thử vào đầu ra bắt buộc.
- Với hai bản hiện có, yêu cầu cụ thể giúp đáp ứng nhiều tiêu chí hơn. Cần các lần thử độc lập nếu muốn kết luận về độ ổn định, thời gian hoặc số vòng sửa.

## 8. Exit ticket
1. Prompt ngắn không nêu cơ chế lưu dữ liệu; bản vague dùng bộ nhớ và mất task sau reload.
2. Constraints tạo khác biệt rõ nhất vì biến mong muốn thành điều kiện kiểm tra cụ thể.
