# Báo cáo thực hành Session 1 và Session 2

> Báo cáo checkpoint M0/M1 được giữ theo kết quả lúc chuẩn bị S1–2 (21 API tests, 3 E2E). Source và PRD hiện đã phát triển tiếp S3–10; xem [kết quả cuối](evidence/verification.md) và [tiến độ](course-progress.md).

**Khóa học:** The Modern AI Software Developer — Course 4.
**Ngày chuẩn bị:** 02/12/2026 (Asia/Bangkok).
**Đề tài đề xuất:** Team Board — quản lý công việc nhóm sinh viên.
**Tên nhóm / thành viên / MSSV:** Chưa cung cấp, cần bổ sung trước khi nộp.
**Phạm vi báo cáo:** So sánh prompt ở Session 1; đặc tả và xây dựng ứng dụng CRUD ở Session 2. Quy trình GitHub thực hiện theo checklist trước khi nộp.

## 1. Vấn đề và mục tiêu
Team Board phục vụ nhóm 4–5 sinh viên theo dõi task, người phụ trách và trạng thái. Giả thuyết: giao việc bằng tin nhắn làm thông tin phân tán, khó tổng hợp tiến độ. Chưa có khảo sát thực tế; sẽ kiểm chứng trước khi mở rộng chức năng. Problem statement: [tài liệu M0](problem-statement.md).

## 2. Session 1 — Từ prompt đến ứng dụng
Đã chuẩn bị hai ứng dụng React/Vite/TypeScript chạy độc lập: bản cơ sở tối thiểu và bản theo prompt có cấu trúc. Prompt có cấu trúc nêu Goal, Context, Constraints, Example, Steps; chỉ định ba trạng thái, tiêu đề 1–80 ký tự, assignee tùy chọn, ngày tạo và localStorage.

| Tiêu chí | Bản cơ sở vague | Bản structured |
|---|---|---|
| Cột và chuyển trạng thái | Có | Có |
| Chặn tiêu đề trống/81 ký tự | Không | Có |
| Assignee/ngày tạo | Không | Có |
| Reload giữ dữ liệu | Không | Có, localStorage |
| Dữ liệu lưu trữ hỏng | Không có lưu trữ | Khởi tạo danh sách an toàn |

E2E tái hiện bản vague nhận task rỗng và mất task khi reload. Điều này cho thấy giả định “React state đủ để lưu task” không đáp ứng nhu cầu lưu bền. Không suy rộng rằng mọi agent nhận prompt mơ hồ đều chọn cách triển khai này.

### So sánh cách người dùng đặt yêu cầu

Vague prompt nêu mong muốn chung chung, thiếu bối cảnh và điều kiện hoàn thành. Structured prompt vẫn ngắn gọn nhưng xác định rõ nhiệm vụ, phạm vi, ràng buộc và cách kiểm tra. Mỗi cặp dưới đây minh họa hai cách viết cho cùng yêu cầu trong Session 1–2; đây là nội dung prompt người dùng gửi, không phải phản hồi của agent hay nhật ký các lượt chạy.

| Question | Vague prompt | Structured prompt |
|---|---|---|
| Xây dựng Team Board | Làm cho tôi một app quản lý công việc nhóm. | Tạo Team Board cho nhóm 4–5 sinh viên bằng React, Vite và TypeScript, CSS thuần. Có ba cột To do/Doing/Done; thêm task và đổi trạng thái. Task gồm id, title bắt buộc 1–80 ký tự sau trim, assignee tùy chọn, createdAt. Lưu localStorage; không login/backend; tối đa 5 file nguồn. Nêu kế hoạch ngắn trước khi code và cung cấp lệnh chạy. |
| Kiểm tra dữ liệu nhập | Kiểm tra dữ liệu cho form giúp tôi. | Trong form thêm task, trim title và chỉ nhận 1–80 ký tự. Với title rỗng, hiện “Title is required”; quá dài, hiện lỗi giới hạn 80 ký tự. Giữ nội dung form khi lỗi và không tạo task. Kiểm tra chuỗi rỗng, toàn khoảng trắng, 80 và 81 ký tự. Giữ nguyên các chức năng khác. |
| Lưu dữ liệu | Cho app lưu được công việc. | Lưu danh sách task và status vào localStorage sau mỗi thay đổi thành công; đọc lại khi mở trang. Giữ id và createdAt khi chuyển trạng thái. Nếu JSON hỏng, mở bảng trống an toàn; nếu ghi thất bại, hiện lỗi và giữ form. Không thêm backend hay thư viện. Kiểm tra tạo → chuyển Doing → reload. |
| Xử lý lỗi mất task | Sửa lỗi mất công việc đi. | Bản hiện tại mất task sau khi reload: mở bảng → thêm “Viết PRD” → F5 → task biến mất. Mong muốn task và status còn nguyên. Kiểm tra luồng lưu/đọc dữ liệu, xác định nguyên nhân rồi sửa tối thiểu. Không đổi stack hoặc giao diện; kiểm thử lại đúng luồng trên. |
| Viết đặc tả sản phẩm | Viết PRD cho dự án này. | Đọc docs/problem-statement.md, soạn docs/PRD.md cho Team Board. Giữ 5 Must stories; mỗi story có ít nhất 2 tiêu chí Given/When/Then. Ghi data model Task, luồng chính, MoSCoW và out of scope. MVP tập trung CRUD và trạng thái; câu hỏi chưa rõ để ở mục Open questions, không tự thêm tính năng. |
| Xây dựng CRUD full-stack | Làm backend và nối với frontend. | Đọc docs/PRD.md và CLAUDE.md. Dùng npm workspaces client/server, React/Vite/TypeScript, Express, Prisma/SQLite và zod. Triển khai GET danh sách/chi tiết, POST, PUT, DELETE /api/tasks và UI CRUD theo US-01. Input sai trả 400 dạng {error:string}, task không tồn tại trả 404; xóa có xác nhận. Nêu kế hoạch trước khi code, kèm migration và lệnh chạy. |
| Kiểm thử ứng dụng | Test xem app có chạy không. | Kiểm tra luồng thêm → sửa → chuyển Doing → reload → hủy xóa → xác nhận xóa. Bổ sung case title rỗng, toàn khoảng trắng, 80/81 ký tự, id sai và task không tồn tại. API dùng SQLite test riêng, không đụng DB dev. Chạy build, lint và test; báo kết quả thực tế cùng lỗi còn lại. |

Ví dụ validation cho thấy “kiểm tra dữ liệu” được cụ thể hóa thành trim, giới hạn 1–80, thông báo lỗi và bốn trường hợp kiểm tra. Thông tin cụ thể giảm phần agent phải đoán và giúp người dùng đánh giá kết quả.

Kết quả ứng dụng được trình bày riêng ở bảng chức năng phía trên và mục 4. Chi tiết prompt chính và phép kiểm tra: [ghi chép Lab 01](../session01/lab01-notes.md), [bộ prompt](../session01/prompts.md).

## 3. Session 2 — Spec, context và full-stack scaffold
Đã viết [PRD v1](PRD.md) với 5 Must stories, mỗi story có ít nhất 2 acceptance criteria Given/When/Then; có MoSCoW và phạm vi loại trừ. US-01 CRUD và US-02 chuyển trạng thái đã triển khai. US-03 lọc, US-04 tìm kiếm, US-05 hạn hoàn thành là backlog cho các session tiếp theo.

[CLAUDE.md](../CLAUDE.md) dưới 150 dòng, mô tả stack, cấu trúc, lệnh dev/build/test/lint và quy tắc. Context dự án chuyển các yêu cầu thành hướng dẫn lâu dài cho agent: tuân thủ PRD, giới hạn phạm vi, kiểm tra input và chạy test trước khi bàn giao.

Kiến trúc: trình duyệt → React/Vite (5173) → proxy `/api` → Express (3001) → Prisma → SQLite. Client không truy cập DB trực tiếp. Cấu trúc monorepo npm workspaces gồm client và server; hai app Session 1 là workspace phụ phục vụ so sánh.

| API task | Hành vi |
|---|---|
| GET collection/detail | Danh sách hoặc task; id không tồn tại trả 404 |
| POST | Kiểm tra input, tạo task trả 201 |
| PUT | Sửa nội dung/người phụ trách/trạng thái trả 200 |
| DELETE | Xác nhận ở UI, xóa DB, trả 204 |

zod kiểm tra body phía server, kể cả khi bỏ qua form. Tiêu đề trim rồi giới hạn 1–80; assignee 0–60; status chỉ todo/doing/done. Lỗi trả JSON `{error:string}`. Có xử lý JSON sai, id không hợp lệ, task không tồn tại; không trả stack trace cho client.

## 4. Kết quả kiểm tra thực tế
| Kiểm tra | Kết quả |
|---|---|
| Khởi tạo DB và migration | Đạt với SQLite local |
| Build TypeScript và Vite | Đạt cả M1 và hai app S1 |
| ESLint | Đạt |
| Vitest/Supertest | 21/21 đạt, SQLite test.db riêng |
| Playwright Chromium | 3/3 đạt, SQLite e2e.db riêng |
| Máy thành viên khác | Chưa chạy |
| GitHub CI / PR / branch protection | Chưa thực hiện |

E2E M1 kiểm tra: tiêu đề rỗng/81 ký tự → tạo → sửa → chuyển trạng thái → reload giữ DB → hủy xóa giữ dữ liệu → xác nhận xóa. [Minh chứng](evidence/verification.md), [ảnh M1](evidence/session02-board.png), [ảnh S1](evidence/session01-structured.png).

Hai lỗi thực tế được phát hiện và sửa: import App không khớp export khiến build TS2613; Prisma schema engine trên Windows lỗi khi file SQLite chưa tồn tại, khắc phục bằng mở file theo chế độ append trước migration, không xóa dữ liệu cũ. Đây là ví dụ cần kiểm tra output thay vì tin mô tả của agent.

## 5. Bài học
Spec càng có ranh giới và ví dụ cụ thể càng dễ kiểm tra. Validation UI giúp phản hồi nhanh; validation server bảo vệ dữ liệu khi API được gọi trực tiếp. localStorage phù hợp bài tập đơn máy; SQLite qua backend phù hợp mô hình full-stack nhưng chưa tự tạo ra đồng bộ realtime hay phân quyền. Test chạy thành công không chứng minh đáp ứng mọi yêu cầu phi chức năng hoặc an toàn để mở công khai.

## 6. Các bước người học cần hoàn tất để nộp M0/M1
- Bổ sung thông tin thật của nhóm, phân vai và xin duyệt đề tài.
- Rà soát PRD, nhận trách nhiệm cho acceptance criteria và cập nhật khi phạm vi thay đổi.
- Tạo repo, thêm thành viên/giảng viên, bảo vệ main, mở PR và được thành viên khác review/merge.
- Nhờ thành viên làm đúng README trên máy khác và ghi kết quả thật.
- Điền exit ticket cá nhân theo tiêu chí đã kiểm tra.

## 7. Nội dung trình bày ngắn
“Team Board giúp nhóm sinh viên quản lý công việc theo ba trạng thái. Session 1 so sánh prompt ngắn với prompt có cấu trúc bằng năm tiêu chí: bản vague đạt 1/5, bản structured đạt 5/5. Khác biệt chính là validation, trường dữ liệu và lưu bền. Session 2 chuyển yêu cầu thành PRD, context dự án và ứng dụng React/Express/Prisma/SQLite có CRUD. Build, lint, 21 test API và 3 test trình duyệt đã đạt. Các bước tiếp theo là review nhóm, hoàn tất quy trình GitHub và phát triển các user story còn lại.”
