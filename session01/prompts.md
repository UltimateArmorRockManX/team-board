# Bộ prompt — Session 1

Hai prompt chính và bảng so sánh: [lab01-notes.md](lab01-notes.md).

## Prompt kiểm tra yêu cầu
```text
Review Team Board against these five requirements:
three columns and status changes; trimmed title of 1–80 characters;
optional assignee; created date; persistence after reload.
For each requirement, identify the relevant code and a reproducible check.
Separate missing behavior from optional improvements.
Only mark a check as passed if it was actually run.
```

## Prompt kiểm chứng phiên bản và API
```text
Read package.json and the lockfile. Which exact React version is used?
List the React APIs used in the project. Check deprecation status against
official documentation. Cite the source and separate facts from assumptions.
```

## Kế hoạch file
- main.tsx: mount React và import CSS.
- app.tsx: kiểu Task, form, validation, ba cột, localStorage.
- CSS thuần dùng chung: client/src/style.css.
- index.html, package.json, tsconfig.json: entry và cấu hình.

## Cách tiếp tục nghiên cứu
Giữ nguyên tiêu chí và bộ kiểm thử khi đổi prompt. Ghi riêng prompt đã thực hiện với prompt sửa đề xuất. Đo thời gian và số vòng sửa trong các lần thử tiếp theo.
