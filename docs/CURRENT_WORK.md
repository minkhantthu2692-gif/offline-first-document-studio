# Current Work

- Date: 2026-03-11
- Current milestone: M1/M2 bridge — local markdown editing persistence.
- Current task: M2 version-history visibility — version count API + UI label (local verification complete; awaiting commit/push approval).
- Last completed: `8f0882f` document version snapshots on save pushed (`main` synced with `origin/main`).
- Next task: manual GUI QA pass for markdown vertical slice; then version listing/restore UX and autosave snapshot compaction policy.
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0). Includes `cargo fmt --check`, `cargo clippy --workspace --all-targets -D warnings`, `cargo test --workspace`, `npm run lint`, `npm run test` (1 passed), `npm run build`.
- Known risks: Each content save creates a `document_versions` row (autosave will create many snapshots; needs compaction/retention policy). No version list/restore UI yet (count only). No conflict handling. No GUI smoke test run in this environment.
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
