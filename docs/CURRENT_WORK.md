# Current Work

- Date: 2026-03-11
- Current milestone: M1/M2 bridge — local markdown editing persistence.
- Current task: M2 editor bridge hardening - expand markdown round-trip smoke coverage (local verification complete; awaiting commit/push approval).
- Last completed: 84334ed TipTap editor GUI smoke pass recorded (main synced with origin/main).
- Next task: address any editor fidelity issues reported by real use; then continue M2 hardening (format adapters / richer markdown support) with ADR+dependency review as needed.
- Tests run:
  - powershell -ExecutionPolicy Bypass -File scripts/check.ps1 - **PASS** (exit 0) on latest code slices. Includes cargo fmt --check, cargo clippy --workspace --all-targets -D warnings, cargo test --workspace, 
pm run lint, 
pm run test, 
pm run build.
  - Frontend tests cover workspace shell render, version list/restore controls, MarkdownEditor mount smoke/no-spurious-change, and TipTap markdown round-trip (headings/strike/hr/inline marks/lists/quote/code fence/link).
  - Infra tests cover: unchanged-save skips snapshot, version list ordering, restore-to-previous-version, and 50-snapshot retention cap.
  - Manual GUI QA (TipTap bridge): **user reported "all passed"** (local desktop run; detailed per-step log not provided in chat).
- Known risks: TipTap markdown extension is early-release (vendor docs); markdown round-trip normalization may change formatting/dirty state beyond tested constructs. Editor is lazy-loaded (main bundle ~158 kB / gzip ~50 kB; editor chunk ~485 kB / gzip ~155 kB). Version snapshot stores saved content (checkpoint) not pre-change diff; restore uses normal update path. No diff preview before restore. Retention limit hardcoded to 50.
- Git state: local uncommitted docs update.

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
