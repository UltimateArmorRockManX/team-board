# Git/GitHub — người học tự thực hiện
Hướng dẫn này dành cho repo có gốc **coursework/**. Tài liệu khóa học ở thư mục cha
giữ local. File .gitignore hiện cho phép source/report/automation của cả 10 session,
loại node_modules/cache/DB/secrets/dist. Không còn whitelist chỉ Session 1–2.

Agent không init/commit/push/merge/tag. Mã hiện đã tổng hợp trong một phiên;
không tạo lịch sử giả để nhận đã có hai PR theo tuần.

## 1. Kiểm tra repo
Từ coursework, người học tự chạy:
```powershell
git status
git rev-parse --show-toplevel
```
Nếu chưa là repo, tạo repo rỗng trên GitHub rồi khởi tạo dưới đây. Nếu đã có repo
hoặc thuộc repo cha, theo lịch sử hiện có; không init lại hoặc xóa index bừa.

## 2. Repo mới
Thay account/URL bằng repo thật, không đặt token vào URL:
```powershell
git init -b main
git add .gitignore README.md
git commit -m "docs: initialize Team Board"
git remote add origin https://github.com/TEN-TAI-KHOAN/team-board.git
git push -u origin main
git switch -c feat/coursework-integration
git add .
git status --short
git diff --cached --stat
git diff --cached --check
```
Kiểm tra không stage .env/DB/node_modules/cache hoặc tài liệu giảng viên.
Sau khi kiểm tra:
```powershell
git commit -m "feat: integrate Team Board coursework and evidence"
git push -u origin feat/coursework-integration
```
Đây là PR tích hợp thực tế sau phiên tăng tốc. Các file pr-us03/04/feature04 là
tài liệu phân tích theo story, không phải PR đã tồn tại hoặc từng merge.
Hỏi giảng viên cách bổ sung quy trình tuần tự nếu rubric bắt buộc hai PR độc lập.

## 3. Review, CI, quyền nhóm
Mời thành viên/giảng viên trong repo settings. Mở PR, dùng pull_request_template.
Thành viên khác đọc và chạy README, để comment câu hỏi + đề xuất thật; xử lý rồi
mới approve/merge. Chờ ba jobs quality/security/postgres; triage Semgrep thật.
Bật protected main/required checks sau khi xác nhận tên check và có run đạt.
Nếu tài khoản/gói không hỗ trợ, ghi giới hạn thay vì nhận đã bật.

## 4. Release
Chỉ sau public smoke, review, CI và checklist được xác nhận:
```powershell
git switch main
git pull --ff-only
git tag v1.0
git push origin v1.0
```
Nếu tag đã tồn tại, không force/rewrite; dùng phiên bản mới theo quyết định nhóm.
README/final report cần URL thật, người phụ trách và link PR/Actions đã kiểm tra.
