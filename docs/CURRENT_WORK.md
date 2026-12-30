# Current Work

- Date: 2026-03-11
- Current milestone: M1/M2 bridge — local markdown editing persistence.
- Current task: M2 planning — initial TipTap markdown bridge dependency review (evidence-linked, no deps added; local verification complete; awaiting commit/push approval).
- Last completed: `a2d2537` dependency review checklist pushed (`main` synced with `origin/main`).
- Next task: finalize minimal package set + verify `@tiptap/core`/`@tiptap/pm` metadata and lockfile/license impact in a controlled install proposal; then implement minimal markdown editor bridge after explicit approval.
- Tests run:
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0). Includes `cargo fmt --check`, `cargo clippy --workspace --all-targets -D warnings`, `cargo test --workspace`, `npm run lint`, `npm run test`, `npm run build`.
  - Frontend tests cover workspace shell render and version list/restore controls.
  - Infra tests cover: unchanged-save skips snapshot, version list ordering, restore-to-previous-version, and 50-snapshot retention cap.
  - Manual GUI QA: **user reported "testing are good"** (local desktop run; detailed per-step log not provided in chat).
- Known risks: Version snapshot stores saved content (checkpoint) not pre-change diff; restore uses normal update path (creates snapshot when content differs). No diff preview before restore. Retention limit hardcoded to 50. TipTap markdown extension is marked early-release by vendor docs; round-trip/fidelity review still required before adoption.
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
