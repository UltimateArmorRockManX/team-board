# Session 5 — Automations và MCP

## 1. Test-and-fix
- Mục tiêu: lặp lại bước chạy test → đọc lỗi → sửa nguồn → kiểm tra.
- File: [.claude/commands/test-and-fix.md](../.claude/commands/test-and-fix.md).
- Input: story hoặc lỗi. Output: failure/root cause/files/results.
- Chạy trong Claude Code: `/test-and-fix US-05 deadline`.
- Tối đa 3 vòng; không thay test/lockfile/migration để vượt kiểm tra.
- allowed-tools cho phép đọc/sửa và một tập lệnh npm. Đây là hạn chế của command;
  quy tắc không sửa tests vẫn là hướng dẫn, không phải filesystem sandbox.
- Phiên hiện tại áp dụng quy trình trong Codex và chạy script thực. Chưa có
  transcript slash command được Claude Code nạp.

## 2. Reviewer chỉ đọc
- File: [.claude/agents/code-reviewer.md](../.claude/agents/code-reviewer.md).
- Input: story + đường dẫn file. Tools chỉ Read/Grep/Glob; không Bash/Edit/Write.
- Prompt chạy: “Use code-reviewer on client/src/board.ts and app.tsx for US-03/04.”
- Output: severity/category/file:line/trigger/impact/fix.
- Caller cung cấp danh sách file, không cần chạy Git. Secret files bị cấm bởi
  hướng dẫn; agent đọc được file khác trong phạm vi cấp quyền, cần kiểm soát
  filesystem nếu dùng với dữ liệu nhạy cảm.
- Đã soạn và kiểm tra cấu trúc; chưa khởi chạy subagent trong Claude Code.

## 3. Playwright MCP — đã chạy thật
[.mcp.json](../.mcp.json) gọi wrapper Node, package.json pin @playwright/mcp 0.0.86; wrapper chọn Chromium trong workspace và headless/isolated.
`scripts/mcp-smoke.mjs` thực hiện initialize, initialized, tools/list rồi gọi:
navigate → fill_form → click → select_option → evaluate → screenshot → delete/dialog.
Trong lượt này đã tạo task qua UI, lưu ngày 2026-12-15, chọn “Hạn gần nhất”,
đọc kết quả và xóa đúng task vừa tạo.
[Transcript](evidence/mcp-transcript.json), [ảnh](evidence/session05-mcp.png).

Chạy lại: `npm.cmd run test:e2e` (tự start app và gọi MCP test).
Khi app đã mở ở localhost:5173, có thể chạy `node scripts/mcp-smoke.mjs`.
Script dùng Chromium đã cài cho Playwright; không cần Chrome cài toàn máy.
Trong Claude Code cần chấp nhận MCP project theo giao diện hiện có và kiểm tra
`/mcp`; không tự nhận bước này đã xong.

## Feature 4
Sắp xếp deadline đã triển khai, có test và kiểm chứng qua MCP.
[Mô tả PR](pr-feature04-sort.md). Logic tie-break/null-last tại `visibleTasks`.
MCP trả tên tool khác ví dụ cũ trong lab: bản đang cài dùng `target` selector,
screenshot bắt buộc scale. Script lấy schema tools/list trước khi dùng.

## Hiệu quả đo được và giới hạn
| Chỉ số | Kết quả |
|---|---|
| UI flow qua MCP | Chạy đạt, transcript giữ tool output |
| Trước/sau theo thời gian con người | N/A — không có baseline đo độc lập |
| Claude command chạy trên máy khác | Chưa thực hiện |
| Bảo đảm reviewer không tự edit | Tools allowlist không có tool viết |

Không suy ra “tiết kiệm X%” khi chưa đo. MCP chạy code trên máy: chỉ tin package
chính thức, pin version, không dùng profile có tài khoản thật và không gửi secrets.

Tham khảo: [Claude skills](https://code.claude.com/docs/en/skills),
[subagents](https://code.claude.com/docs/en/sub-agents),
[Playwright MCP](https://github.com/microsoft/playwright-mcp).
