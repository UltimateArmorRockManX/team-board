> Checkpoint M1 trước Session 3–10. Mã hiện đã tổng hợp; xem [Git guide](git-guide.md) và [verification cuối](evidence/verification.md) trước khi mở PR.

# M0/M1: Team Board spec và CRUD task

Nhóm cần một bảng công việc có thể lưu lại khi tải trang. Thay vì chỉ lưu React state, ứng dụng M1 dùng React → Express/zod → Prisma/SQLite; hỗ trợ thêm, xem, sửa, chuyển trạng thái và xác nhận xóa task.

Kèm theo problem statement, PRD (5 Must stories), CLAUDE.md và README. Hai ứng dụng S1 phục vụ so sánh prompt theo năm tiêu chí; ghi chép có prompt cụ thể, bảng kết quả và prompt cải tiến đề xuất.

Kiểm tra local đã đạt: build cả 3 app/server, lint, 21 test API, 3 E2E Chromium. Test API dùng test.db; E2E dùng e2e.db. Xem docs/evidence/verification.md và ảnh demo.

Người review cần tự kiểm tra:
- [ ] Làm theo README trên máy của mình, ghi môi trường và kết quả.
- [ ] Thử tiêu đề rỗng/81 ký tự và CRUD, reload giữ dữ liệu.
- [ ] Xem scope US-01/US-02; không coi các story backlog đã hoàn thành.
- [ ] Kiểm tra không có secrets, node_modules, cache hoặc DB được stage.
- [ ] Để lại ít nhất một câu hỏi và một đề xuất cải thiện cụ thể.

Giới hạn: localhost, chưa login/phân quyền, chưa public deploy. Tên nhóm, thành viên và phê duyệt đề tài cần bổ sung. Mô tả này là bản nháp để người học tạo PR, chưa phải PR đã được mở/merge.
