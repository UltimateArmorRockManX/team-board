# PR chuẩn bị — Feature 4 sắp xếp theo hạn
Hành vi: ngày sớm trước, cùng ngày ưu tiên id lớn hơn, không hạn cuối cùng.
Đổi “Mới nhất” khôi phục id giảm dần. Mỗi cột dùng thứ tự đã chọn.

`visibleTasks` filter tạo mảng mới trước sort nên không làm đổi state gốc.
Deadline là ISO date-only đã validate ở server; so sánh chuỗi không dịch múi giờ.

Automation được áp dụng trong phiên Codex: thực hiện chu trình test/review theo
nội dung `.claude/commands/test-and-fix.md`; chạy Playwright MCP thật để tạo task,
chọn “Hạn gần nhất”, đọc kết quả và chụp ảnh. Transcript:
[Playwright MCP](evidence/mcp-transcript.json).
Chưa chạy slash command hoặc subagent bên trong Claude Code vì CLI không có trên máy.

Review: unit test tie-break/null-last/immutability, E2E và MCP.
PR/review/merge trên GitHub đang chờ người học.
