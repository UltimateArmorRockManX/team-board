# Session 10 — Demo Day, 7 phút + Q&A 5 phút

## Bộ sản phẩm
- [Final report](final-report.md), [bản PDF](final-report.pdf).
- [8 slide PDF](demo-day.pdf), [HTML có thể sửa](demo-day.html).
- [Video backup local](demo-backup.webm): khoảng 2 phút, có chú thích tiếng Việt, không âm thanh. Đây là bản localhost; cần ghi lại khi đã có public URL.
- [Kết quả kiểm tra](evidence/verification.md), [runbook](runbook.md).

## Run-sheet 7 phút
| Thời điểm | Nội dung và câu nói chính |
|---|---|
| 0:00–0:40 | Vấn đề: nhóm cần nhìn rõ ai làm gì và hạn; đây là giả thuyết chưa phỏng vấn |
| 0:40–1:10 | Giải pháp: một board, ba trạng thái; chọn chức năng theo 5 Must stories |
| 1:10–3:30 | Live: thêm deadline → Doing → reload → filter/search/sort → Done → clear hạn/xóa |
| 3:30–4:20 | Kiến trúc React/Express/Prisma; local SQLite, production PG đã chuẩn bị |
| 4:20–5:20 | Cách dùng agent: spec/plan/verify, command/reviewer config và MCP chạy thật |
| 5:20–6:20 | Tests, security audit còn mở, a11y và bài học drill local |
| 6:20–7:00 | Phạm vi còn thiếu: public deploy/review nhóm; kế hoạch kiểm chứng người dùng |

Chạy localhost khi rehearsing phải nói rõ local. Khi có public URL thì demo từ URL
đó theo Lab10; hiện chưa thể tự nhận đã đáp ứng yêu cầu này.
Người điều khiển demo không nhập token trên màn hình đang được ghi hình.
Đề xuất phân vai: PO mở đầu/kết; frontend trình bày flow; QA nói tests;
DevOps nói security/ops. Tên người và sở hữu code cần xác nhận thật.

## Demo dự phòng
Nếu API lỗi, mở PDF/ảnh main-flow và video; nói rõ đây là bản ghi local.
Video dùng dữ liệu mẫu Lan/Minh/An, không người dùng thật. Giữ một terminal sẵn
`npm.cmd run dev`, health kiểm tra trước khi diễn tập.
Không sửa code lớn hoặc chạy migration trên sân khấu.

## Q&A: câu hỏi và ý cần giải thích
1. **Save đi đâu?** Form validate → POST/PUT JSON → auth/origin/body validation →
   Prisma ghi DB → client GET lại → reset/notice. Khi lỗi giữ draft.
2. **Tại sao validate server?** Người dùng có thể gọi API bỏ qua form; server mới
   quyết định dữ liệu có được ghi hay không.
3. **Ngày có bị lệch múi giờ?** Dùng date-only string; hiển thị bằng split/reverse,
   không parse YYYY-MM-DD thành Date. Overdue so với ngày local, done được miễn.
4. **Tại sao null cho owner filter?** * là giá trị hợp lệ của người dùng; dùng kiểu
   riêng và encode option tránh va chạm.
5. **Sort có sửa state?** filter tạo mảng mới rồi mới sort; có test giữ mảng gốc.
6. **Không token nhưng CORS cho phép có ghi được?** Không; server vẫn trả 401.
   CORS không bảo vệ API khỏi client không phải trình duyệt.
7. **Production 500/503 thì làm gì?** Health/requestId/JSON logs → thay đổi gần
   nhất → phục hồi config/release → probe health và CRUD; không paste secrets.
8. **Vì sao audit chưa sạch?** Runtime hiện 0; full toolchain còn 4 high Prisma
   cần nâng major và kiểm tra, không giấu bằng báo cáo “0 vulnerabilities”.
9. **AI đã sai ở đâu?** Test suite race bị nhầm là app write sai; MCP found=true
   bị hiểu sai do chuỗi JSON escape; select labels cần kiểm tra browser thật.
10. **PR đã review nào?** Chưa có PR/reviewer thật; mở mô tả đã chuẩn bị và nói
    đúng trạng thái, không nhận review do agent tự làm là review của mình.

## Retrospective để người học tự trả lời
Bài học kỹ thuật đã có: agent tạo nhiều mã nhanh nhưng test, spec và đọc lỗi quyết
định chất lượng. Việc cần giữ: DB test riêng, evidence, scoped automation.
Việc cần đổi: hoàn tất review/human acceptance sớm thay vì dồn cuối khóa.
Câu “tôi đóng góp gì, tôi hiểu code nào” phải viết bằng dữ liệu cá nhân thật.

Peer evaluation nộp riêng theo LMS. Không ghi đánh giá đồng đội khi chưa có nhóm.
Tag/release theo [Git guide](git-guide.md), chỉ khi đã đạt tiêu chí phát hành.
