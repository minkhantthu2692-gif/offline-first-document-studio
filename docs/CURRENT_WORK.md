# Current Work

- Date: 2026-03-11
- Current milestone: M1 — local data and workspace.
- Current task: M1-T2a repository ports + SQLite project/document repositories + use cases (local verification complete; awaiting commit/push).
- Last completed: M1-T1 SQLite/storage foundation pushed (`1134ef3`).
- Next task: M1-T2b Tauri commands + minimal frontend wiring for project/document CRUD.
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0)
  - Includes: `cargo fmt --all -- --check` PASS; `cargo clippy --workspace --all-targets -- -D warnings` PASS; `cargo test --workspace` PASS (includes repo CRUD round-trip integration test); `npm run lint` PASS; `npm run test` PASS; `npm run build` PASS.
- Known risks: No Tauri commands/UI wiring yet. No file asset storage/import pipeline. No update/delete/versioning flows. ID/timestamp generation is still caller-provided.
- Git state: `main` tracks `origin/main` at `1134ef3`. Local uncommitted M1-T2a changes present.

## M1-T1 scope (this task)

### Goal
Establish local persistence foundations required by M1 without implementing full document workflows.

### Acceptance criteria
- Database conventions documented (IDs, timestamps, foreign keys, migration policy).
- Initial SQLite migration creates minimal `projects` and `documents` tables with indexes/constraints.
- Rust infrastructure can open SQLite DB, enable foreign keys/busy timeout/WAL-friendly pragmas, and run migrations.
- Integration tests verify migration on fresh DB and basic project/document insert+query round trip.
- No secrets stored; no network/AI dependency.
- Existing checks pass.

### Out of scope
- Full import pipeline, file asset storage, autosave, versioning, backup/restore UI, Tauri CRUD commands, frontend project management.
