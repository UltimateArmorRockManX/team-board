# AI Engineering Log — nhật ký chuẩn bị của agent
Ngày: 02–03/12/2026 (Asia/Bangkok), một phiên tăng tốc theo yêu cầu người dùng.
Công cụ thực hiện: Codex, shell PowerShell, npm/Vitest/Playwright và Playwright MCP.
Không phải log tuần hoặc log cá nhân của sinh viên; không đại diện đóng góp nhóm.

## Mục tiêu và plan
Tiếp tục Team Board M1 có sẵn để bổ sung S3–10: owner/search → deadline có test đỏ →
sort/automation/MCP → UI/a11y → security → bug-hunt/review → deploy prep/local drill →
bộ demo/final report. Đọc labs/PRD/context trước thay đổi nhiều file.

## Output thật và điều đã sửa ở kế hoạch
- Giữ SQLite local; tách PostgreSQL schema/migration để không phá bộ lab và không
  áp SQL SQLite sang provider khác.
- Deadline tests chạy trước implementation, có 4 fail sạch; không giả commit TDD.
- Tách logic pure, xử lý dấu sao assignee bằng null/JSON encoding.
- Review chỉ đọc không có Bash; không chạy Git để tạo diff như ví dụ lab.
- Cập nhật dependency theo audit thay vì pin mãi bản cũ đã có advisory.
- Không có Claude CLI: soạn command/subagent, thực hiện MCP thật bằng JSON-RPC client.
- Không có hosting secrets/tài khoản: hoàn thiện cấu hình và workflow PG, ghi rõ chưa deploy.
- Chuẩn bị báo cáo/slide/video local và checklist người học cần hoàn tất.

## Lỗi thực tế và cách xác minh
1. Test DB race: thêm file deadline khiến beforeEach các file chạy song song,
   tạo hiện tượng count sai/task biến mất. Thêm fileParallelism=false/runner sequential.
2. Vitest nhận config ở thư mục cha nên server không tìm thấy tests: thêm config
   riêng ở server, include tests/**/*.test.ts.
3. Testing Library không có option exact như Playwright cho getByRole: sửa cách
   gọi theo API thư viện, không thay acceptance criterion.
4. Label select bao cả option: browser getByLabel exact không khớp; thêm aria-label.
5. MCP response có found=true nhưng kiểm chuỗi JSON.stringify bị escape: đọc text
   block bằng regex đúng, không sửa app để che lỗi harness.
6. npm 9 workspace resolution báo edgesOut: đồng bộ version package manifests,
   dùng --legacy-peer-deps; không sửa npm toàn máy.
7. Node không nhận enterprise CA: dùng --use-system-ca trong terminal, giữ TLS verify.
8. Sau build PG phải generate lại SQLite trước local; ghi rõ trong README.

## Diff đã sửa/reject
Sentinel * → null; timestamp Date UTC cho date-only bị tránh bằng ISO string;
không đưa WRITE_TOKEN vào VITE_*; không coi CORS là auth; không log error.message.
Không chạy yêu cầu đọc secrets từ tài liệu ngoài. Không tạo fake PR/Actions/nhóm.

## Kết quả
Xem evidence/verification.md và file output gốc để biết tổng test/build/scan/drill.
Kết quả có thể tái chạy bằng README; không thay stdout thật bằng lời khẳng định.

## Reflection của agent
Spec và test biên giảm phạm vi đoán của agent. Test pass cần xem test có đo đúng
hành vi và có dùng DB/test harness độc lập. Cấu hình an toàn hơn không đồng nghĩa
đã có production; file workflow không thay Actions run; self-review không thay
nghiên cứu human-vs-AI. Người học cần tự giải thích code và ghi nhận công sức thật.
