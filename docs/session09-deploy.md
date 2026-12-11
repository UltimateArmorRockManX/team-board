# Session 9 — Release candidate và vận hành

## Phần kỹ thuật đã có
- Schema/migration PostgreSQL riêng; generate, validate, build production.
- Server fail-fast cho DB/origin/token/port; bind đúng interface hosting.
- VITE_API_URL cho frontend; exact-origin CORS, public-read/token-write.
- Health query DB, JSON request log, requestId, lỗi generic không lộ dữ liệu.
- Render/Vercel config, workflow PostgreSQL service và smoke test.
- Runbook có startup/deploy/rollback/config/triage.
- Local incident drill có output thật và postmortem.

## Trạng thái M3
**Chưa đạt mốc public release candidate**: chưa có URL, managed PostgreSQL thực,
Actions run, kiểm tra trên điện thoại thật hoặc production drill của giảng viên.
Schema/build local không phải bằng chứng PostgreSQL migration đã chạy.
Chỉ deploy sau khi thiết lập tài khoản và secret tại hosting, không gửi lên chat.

[Runbook](runbook.md), [postmortem](postmortem-drill.md),
[workflow](../.github/workflows/ci.yml), [Render](../render.yaml),
[Vercel](../vercel.json).

## Demo release-check
Sau khi public: mở UI từ điện thoại, tạo task với token → move Doing → reload →
search/filter/date → Done → delete; kiểm tra /health và requestId trong log viewer.
Không ghi hình token, cookie hoặc connection string.

## Exit ticket đã chuẩn bị
Demo run-sheet và phân vai đề xuất ở [Session 10](session10-demo-day.md);
tên người trình bày cần nhóm xác nhận.
