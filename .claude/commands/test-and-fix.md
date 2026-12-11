---
description: Run acceptance tests and repair source failures, at most three rounds
argument-hint: [user story or failure description]
allowed-tools: Read, Grep, Glob, Edit, Write, Bash(npm.cmd test), Bash(npm test), Bash(npm.cmd run lint), Bash(npm run lint), Bash(npm.cmd run build), Bash(npm run build)
---
Read CLAUDE.md and docs/PRD.md. Scope: $ARGUMENTS.
Run npm.cmd test (npm test on Unix). Capture exit code and failing case names.
If green, stop and report totals. Otherwise explain the root-cause hypothesis.
Repair application source only; never edit tests, snapshots, assertions, lockfiles,
security config or migrations to obtain a pass. If a test contradicts the PRD,
stop with evidence. Repeat up to three repair/retest rounds.
No Git, secrets, publishing, dependency installs or deletion.
Finish with the command, actual result, source files changed and unresolved issues.
