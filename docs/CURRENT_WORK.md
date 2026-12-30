# Current Work

- Date: 2026-03-11
- Current milestone: M0 — engineering foundation.
- Current task: M0 follow-up polish (scripts + real frontend smoke test) — local verification complete; awaiting commit/push approval.
- Last completed: M0-T1 baseline scaffold pushed (`7269d69`) and M0 follow-up local checks.
- Next task: confirm CI green on GitHub Actions, then M1 planning/start (SQLite/local-storage conventions) per task protocol.
- Tests run (this session, after follow-up changes):
  - `powershell -ExecutionPolicy Bypass -File scripts/check.ps1` — **PASS** (exit 0)
  - Includes: `cargo fmt --all -- --check` PASS; `cargo clippy --workspace --all-targets -- -D warnings` PASS; `cargo test --workspace` PASS (5 unit tests, 0 failed); `npm run lint` PASS; `npm run test` PASS (1 Vitest test); `npm run build` PASS.
  - `cargo build -p studio-desktop` — PASS (earlier in session, Windows dev build)
- Known risks: Tauri GUI `tauri dev` interactive launch not smoke-tested (compile/build verified). CI not confirmed on GitHub runners from this environment. npm on this machine warns about blocked esbuild install scripts, but install/build/test succeeded; monitor CI.
- Git state: `main` tracks `origin/main` at `7269d69` before this follow-up. Uncommitted M0 follow-up changes present locally.

## M0 follow-up summary

### Added/changed
- `apps/desktop`: added `@tauri-apps/cli` + React Testing Library/Vitest jsdom test deps; real smoke test (`WorkspaceShell.test.tsx`); `vitest.config.ts`; npm scripts (`test`, `test:watch`, `tauri`, `tauri:dev`, `tauri:build`).
- `scripts/`: added `check.ps1` and `check.sh` (non-destructive, fail-loudly local checks) + README update.
- Docs updated.

### Still not implemented (intentional)
- Document workflows, SQLite/migrations, AI/providers/jobs, OCR/PDF/DOCX/PPTX, real project tree.
