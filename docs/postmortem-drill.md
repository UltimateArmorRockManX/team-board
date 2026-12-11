# Postmortem — diễn tập cấu hình DB local
Ngày: 02/12/2026. Mức độ: diễn tập, không có người dùng production.
Người điều phối/inject fault: Codex trong phiên chuẩn bị. Không gán cho giảng viên.

## Tóm tắt
Server dùng drill.db riêng hoạt động bình thường. Đổi DATABASE_URL sang đường dẫn
SQLite trong thư mục không tồn tại làm health trả 503. Khôi phục URL cũ và restart
đưa health về 200; create 201/delete 204 xác minh luồng ghi.

## Tác động
Chỉ instance cổng 3031 và drill.db; không thay dev.db, e2e.db hoặc dịch vụ public.
Không có dữ liệu người dùng thật hoặc thời gian downtime production để báo cáo.

## Timeline (Asia/Bangkok, UTC+7)
Nguồn JSON dùng UTC; giờ dưới đây đã đổi +7, cùng ngày 02/12/2026.
| Giờ | Sự kiện | Bằng chứng |
|---|---|---|
| 23:37:10.236 | Baseline | health 200, status/db ok |
| 23:37:10.599 | Inject config sai và phát hiện | health 503 + requestId |
| 23:37:10.948 | Khôi phục config/restart | health 200 |
| 23:37:10.979 | Probe phục hồi | POST 201, DELETE 204 |

Đây là script tự động dưới một giây, không phải đo MTTR của nhóm người vận hành.
[Timeline gốc](evidence/incident-drill.json), [JSON logs](evidence/incident-drill-logs.jsonl).

## Nguyên nhân gốc và yếu tố góp phần
URL hợp lệ về dạng nhưng trỏ tới DB không truy cập được. Kiểm tra config tĩnh
không thể bảo đảm connectivity. Health query SELECT 1 phát hiện lỗi runtime.
Lỗi trả generic + requestId; truy nguyên bằng log/status, không lộ DB URL.

## Điều làm tốt
Tách DB diễn tập khỏi dữ liệu dev; có bước baseline và recovery; không chỉ restart
rồi mặc định coi đã khỏi. Phục hồi được xác nhận bằng cả health và thao tác ghi.

## Điều cần cải thiện
Chưa có alert theo thời gian, dashboard hay phân vai người thật. Health có thể
phát hiện DB lỗi nhưng không tự sửa hoặc đảm bảo mọi query nghiệp vụ hoạt động.

## Action items
| Việc | Owner | Trạng thái / cách kiểm tra |
|---|---|---|
| Giữ script drill có DB riêng | Người học DevOps (chưa phân công) | Đã có script, chạy lại bằng npm run drill |
| Bổ sung alert 5xx/health trên hosting | Chưa phân công | Chờ public deploy |
| Diễn tập với lỗi giảng viên tạo | Nhóm + giảng viên | Chưa thực hiện |
| Kiểm tra backup/restore PostgreSQL staging | Chưa phân công | Chưa có DB hosting |

Không quy lỗi cá nhân; cần quy trình thay config và kiểm tra health/CRUD trước và
sau phát hành.
