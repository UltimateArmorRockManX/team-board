# Kịch bản báo cáo 5–7 phút

## Chuẩn bị
Chạy `npm.cmd run dev` từ coursework/, mở cổng 5173. Mở hai terminal khác chạy `npm.cmd run dev:vague` và `npm.cmd run dev:structured`, mở cổng 5174/5175. Nếu không có thời gian, dùng ảnh trong docs/evidence. Không có URL public.

## Trình bày
1. 40 giây: giới thiệu người dùng, vấn đề giả định, phạm vi bảng ba cột; chưa khảo sát hoặc chốt nhóm.
2. 90 giây: bản vague thêm tiêu đề rỗng, refresh thấy mất dữ liệu; structured thử rỗng/81 ký tự, thêm “Viết PRD” cho “Lan”, chuyển Doing và refresh giữ dữ liệu. Đối chiếu bảng năm tiêu chí trong lab01-notes.
3. 60 giây: mở PRD, giải thích một Given/When/Then; mở CLAUDE.md, chỉ lệnh và quy tắc có thể kiểm chứng.
4. 120 giây: app full-stack thêm task, sửa tên, đổi trạng thái, refresh; bấm Xóa rồi Hủy, sau đó Xóa xác nhận. Mở /health. Giải thích request đi từ UI qua API đến SQLite.
5. 45 giây: mở kết quả test/ảnh minh chứng. Nêu rõ 21 API tests và 3 browser tests, chưa có CI hoặc PR thật.
6. 30 giây: trình bày backlog session tiếp theo và các việc cần nhóm/giảng viên hoàn tất.

## Tự ôn để trả lời giảng viên
- Vì sao cần validate cả client và server? Client có thể bị bỏ qua bằng request trực tiếp; server chịu trách nhiệm dữ liệu hợp lệ.
- Reload khác nhau thế nào? Vague chỉ state; structured đọc localStorage; M1 gọi API lấy SQLite.
- PUT làm gì? Thay các trường chỉnh sửa; ví dụ thiếu assignee/status dùng mặc định; không đổi id/createdAt.
- Tại sao phải hỏi xác nhận xóa? Giảm thao tác nhầm; hủy không gửi DELETE.
- Test có làm mất task đang dùng? Không dùng dev.db; test API dùng test.db, browser dùng e2e.db.
- Code nào bạn phải giải thích? app.tsx: save/change/load; server app.ts: schema → route → Prisma → error handler.
- Phần nào cần hoàn tất tiếp? Xem checklist cuối báo cáo và backlog trong PRD.

## Exit ticket Session 2 — ví dụ để thành viên nhận trách nhiệm
“Given tiêu đề toàn khoảng trắng, When tôi bấm Thêm, Then hiện Title is required và không gửi request.” Mỗi thành viên cần tự chọn tiêu chí khác và thực sự kiểm tra trước khi gửi LMS.
