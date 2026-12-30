# Current Work

- Date: 2026-03-11
- Current milestone: M1/M2 bridge — local markdown editing persistence.
- Current task: M2 version-history API — list document versions (local verification complete; awaiting commit/push approval).
- Last completed: `e9f3327` skip snapshot for unchanged content pushed (`main` synced with `origin/main`).
- Next task: version list/restore UX in desktop UI; then retention/compaction policy; then manual GUI QA pass.
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0). Includes `cargo fmt --check`, `cargo clippy --workspace --all-targets -D warnings`, `cargo test --workspace`, `npm run lint`, `npm run test` (1 passed), `npm run build`.
- Known risks: Version list command exists but no UI yet. No restore flow. Autosave snapshot volume still needs retention/compaction policy. No GUI smoke test run in this environment.
- Git state: local uncommitted changes for this slice.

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
