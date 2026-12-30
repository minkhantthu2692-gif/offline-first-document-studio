# Current Work

- Date: 2026-03-11
- Current milestone: M1/M2 bridge — local markdown editing persistence.
- Current task: M2 markdown import/export slice (local verification complete; push pending due to prior schannel auth errors).
- Last completed: M1-T3 local markdown save flow pushed? local commit exists (`03f450e`) but push previously failed; this slice includes further M2 work.
- Next task: strengthen markdown vertical slice with autosave/reopen validation and source metadata display; then move to M2 editor bridge planning.
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0) after `cargo fmt --all`.
- Known risks: Import/export uses native dialog plugin + Rust file IO (least-privilege capability added for dialog open/save only). No overwrite on export by default; OS dialog behavior still needs manual QA. No import size/type validation beyond basic extension/10MB check. No autosave/version history.
- Git state: `main` ahead of `origin/main` (includes local unpushed commits). Uncommitted M2 import/export changes present.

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
