# Minh chứng kiểm tra local — 02/12/2026

Môi trường: Windows PowerShell, Node v22.19.0, npm 9.8.0. Không chạy lệnh Git.

| Lệnh đã chạy từ coursework/ | Kết quả ghi nhận |
|---|---|
| npm.cmd install --no-audit --no-fund | Cài dependency trong workspace |
| npm.cmd run db:setup | Prisma Client 6.19.0; migration 202612020001_init áp dụng/không còn pending |
| npm.cmd run build | Client, server và 2 app S1 đều build thành công |
| npm.cmd run lint | Không lỗi |
| npm.cmd test | Vitest: 1 file, 21 tests passed |
| npm.cmd run test:e2e | Playwright: 3 passed, Chromium headless |

Đây là bản tổng hợp kết quả tool, không phải log tự khai của thành viên. Source test: `server/tests/tasks.test.ts` và `e2e/board.spec.ts`. Không có test bị skip hay mock DB; API dùng SQLite thật riêng `test.db`; E2E dùng `e2e.db`.

Ảnh E2E chụp trước khi xóa task demo: [M1](session02-board.png), [S1 structured](session01-structured.png). Ảnh là localhost với dữ liệu mẫu, không phải minh chứng đã deploy.

Chưa kiểm chứng: cài lại ở máy khác, hiệu năng 50 task, CI trên GitHub, mobile thực, người dùng thực, quy trình review nhóm, bảo mật production. Mục tiêu trong PRD chỉ được gọi là đạt khi có phép đo tương ứng.
