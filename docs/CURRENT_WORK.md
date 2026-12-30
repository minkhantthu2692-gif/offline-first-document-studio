# Current Work

- Date: 2026-03-11
- Current milestone: M1 — local data and workspace (foundation slice).
- Current task: M1-T1 SQLite/storage foundation — conventions, initial migration, migration runner, basic repository smoke tests (local verification complete; awaiting commit/push approval).
- Last completed: M0 follow-up pushed (`658ccb0`).
- Next task: M1-T2 project/document metadata CRUD use cases + repository interfaces + Tauri commands + minimal UI wiring (after this slice is approved).
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0)
  - Includes: `cargo fmt --all -- --check` PASS; `cargo clippy --workspace --all-targets -- -D warnings` PASS; `cargo test --workspace` PASS (includes new infrastructure DB tests: migration/FK enforcement + project/document round trip); `npm run lint` PASS; `npm run test` PASS (1 frontend smoke test); `npm run build` PASS.
- Known risks: Schema is minimal baseline only (no versions/assets/jobs/settings tables yet). No backup/restore/orphan cleanup implemented. `sqlx`/`libsqlite3-sys` (bundled) increases compile time; CI must confirm cross-platform. Migration runner exists but app startup is not yet wired to initialize DB.
- Git state: `main` tracks `origin/main` at `658ccb0`. Local uncommitted M1-T1 changes present.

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
