# Kết quả kiểm tra local — 02–03/12/2026
Môi trường: Windows PowerShell, Node v22.19.0, npm 9.8.0, Chromium headless.
Chỉ các kết quả dưới có output thực; repo/Actions/public deploy chưa được tạo.

| Kiểm tra | Kết quả | Output |
|---|---|---|
| Clean install | npm ci --legacy-peer-deps đạt từ lockfile | [install](clean-install.txt) |
| DB setup | SQLite migration init + deadline đã áp dụng, Prisma 6.19.3 | [db setup](db-setup.txt) |
| Build | Client, server, 2 app S1 đạt | [build](build.txt) |
| Lint | 0 lỗi | [lint](lint.txt) |
| API/config/security | 47 passed | [unit/API](session04-green.txt) |
| Logic/React + bug hunt | 23 passed: 15 frontend + 8 bug-hunt | [unit/API](session04-green.txt) |
| Tổng unit/API/exercise | **70 passed** | 7 test files |
| Playwright | **8 passed**, gồm live MCP | [browser](e2e.txt) |
| Deadline trước implementation | 4 failed / 29 passed, 33 total | [red](session04-red.txt) |
| Bug hunt trước sửa | 5 failed / 5 | [red](session08-red.txt) |
| axe desktop | 0 violations, 23 passes, 1 incomplete | [axe](accessibility.json) |
| Responsive/keyboard | 375px không tràn; Tab/focus assertions đạt | [mobile](session06-mobile.png) |
| 50 task load/render localhost | **261.95 ms**, 1 lượt, mục tiêu <1000ms | [performance](performance.json) |
| Playwright MCP | initialize/list + create/sort/read/screenshot/delete | [transcript](mcp-transcript.json) |
| Local incident drill | 200 → fault/503 → restore/200 → CRUD | [timeline](incident-drill.json), [logs](incident-drill-logs.jsonl) |
| Audit trước | 18 package entries: 4 critical, 6 high, 8 moderate | [before](audit-before.json) |
| Audit sau | 4 high trong Prisma CLI toolchain | [after](audit-after.json) |
| Audit runtime | 0 findings | [runtime](audit-runtime.json) |
| Source policy scan | 0 khớp, chỉ 3 pattern cấm | [scan](source-policy-scan.json) |
| PostgreSQL schema validate | Hợp lệ | script db:validate:production |
| Production build | Generate PG + server/client build đạt | [build PG](build-production.txt) |
| PDF export | 8 slide, report 6 trang, không overflow HTML | [export](document-export.json) |

Ảnh [main flow](session10-main-flow.png), [MCP](session05-mcp.png), [UI A](ui-variant-a.png),
[UI B](ui-variant-b.png). Dữ liệu đều là fixture local, không phải khảo sát/public users.
Video local ở ../demo-backup.webm, khoảng 2 phút, có chú thích tiếng Việt, không âm thanh.
Không có skip test hoặc dùng dev.db làm dữ liệu reset. Security tests dùng mock lỗi
DB để kiểm redaction/503; các CRUD/date acceptance dùng SQLite thật.
Source policy scan không thay Semgrep. Schema validate/build không chứng minh
PostgreSQL connectivity/migration thực. Một lần đo localhost không phải SLA.
Axe có 1 incomplete cần con người kiểm tra, không đồng nghĩa full WCAG compliance.

Chưa kiểm chứng: máy thứ hai, Claude Code command/subagent loading, Lighthouse,
review/feedback người thật, Semgrep run, GitHub Actions/branch protection, managed
PostgreSQL runtime, public URL, điện thoại thật, production drill của giảng viên,
peer evaluation, release/tag hoặc LMS submission.
