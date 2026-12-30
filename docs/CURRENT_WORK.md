# Current Work

- Date: 2026-03-11
- Current milestone: M1 — local data and workspace.
- Current task: M1-T2b Tauri commands + minimal frontend wiring for project/document CRUD (local verification complete; awaiting commit/push).
- Last completed: M1-T2a repository ports/use cases pushed (`ad31275`).
- Next task: M1-T3 Markdown document save/load editing path (content update command + autosave/reopen flow) as first vertical-slice step toward M2.
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0)
  - Includes: `cargo fmt --all -- --check` PASS; `cargo clippy --workspace --all-targets -- -D warnings` PASS; `cargo test --workspace` PASS; `npm run lint` PASS; `npm run test` PASS (workspace shell smoke test updated); `npm run build` PASS.
- Known risks: Document content is create/read only (no update autosave yet). No import pipeline, no file assets, no version history, no backup/restore. DB is initialized in app data dir at startup but startup/migration errors will block app launch (intentional fail-fast). GUI runtime smoke not executed here.
- Git state: `main` tracks `origin/main` at `ad31275`. Local uncommitted M1-T2b changes present.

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
