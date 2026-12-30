# Current Work

- Date: 2026-03-11
- Current milestone: M1/M2 bridge — local markdown editing persistence.
- Current task: M1-T3 document content update/save round trip (local verification complete; awaiting commit/push).
- Last completed: M1-T2b Tauri commands + minimal frontend project/document CRUD pushed (`69a319e`).
- Next task: M2 markdown import/export vertical slice (file import into local workspace + export to new file; source metadata preservation).
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0) after `cargo fmt --all`.
- Known risks: Manual save only (no autosave/version history/conflict handling). No import/export yet. Editor is plain textarea (no TipTap/ProseMirror yet).
- Git state: `main` tracks `origin/main` at `69a319e`. Local uncommitted M1-T3 changes present.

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
