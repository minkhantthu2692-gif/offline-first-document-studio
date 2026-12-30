# Current Work

- Date: 2026-03-11
- Current milestone: M1/M2 bridge — local markdown editing persistence.
- Current task: M1/M2 local workspace CRUD hardening — document rename (local verification complete; awaiting commit/push approval).
- Last completed: `5adf984` manual QA checklist + updated-at display pushed (`main` synced with `origin/main`).
- Next task: manual GUI QA pass for markdown vertical slice; then version-history/source-retention basics (M2/M1 follow-up).
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0). Includes `cargo fmt --check`, `cargo clippy --workspace --all-targets -D warnings`, `cargo test --workspace`, `npm run lint`, `npm run test` (1 passed), `npm run build`.
- Known risks: Rename uses simple prompt (no inline validation UI beyond backend validation). Autosave is debounce-based (1.2s) client-side only; no conflict/version history. No GUI smoke test run in this environment. Push commands may print schannel/NativeCommandError noise in this shell even when ref updates succeed; verify with `git status -sb`.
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
