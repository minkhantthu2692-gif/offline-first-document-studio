# Current Work

- Date: 2026-03-11
- Current milestone: M0 — engineering foundation.
- Current task: M0-T1 baseline scaffold (Tauri 2 + Rust workspace + React/TS shell) — local Windows verification complete; awaiting commit/push approval.
- Last completed: M0-T0 preflight (toolchain installed/verified) and M0-T1 scaffold implementation.
- Next task: validate CI on GitHub (Windows/macOS/Linux), then proceed to M1 local storage/migrations design (do not start before task scope/approval).
- Tests run (this session):
  - `cargo fmt --all -- --check` — PASS
  - `cargo clippy --workspace --all-targets -- -D warnings` — PASS
  - `cargo test --workspace` — PASS (5 unit tests: shared/domain/application/infrastructure + tauri command; doc-tests 0)
  - `cargo check --workspace` — PASS
  - `cargo build -p studio-desktop` — PASS (Windows dev build)
  - `npm install` (apps/desktop) — PASS (lockfile generated; npm warned about blocked esbuild install scripts on this machine; build still succeeded)
  - `npm run build` (`tsc --noEmit && vite build`) — PASS
  - `npm run lint` (`tsc --noEmit`) — PASS (covered by build/typecheck)
  - `npm run test` (`vitest run --passWithNoTests`) — not run separately after final edits (build/typecheck passed; no frontend tests yet)
- Known risks: Tauri GUI `dev` launch not smoke-tested interactively in this session (compile/build passed). CI workflow added but not yet executed on GitHub runners. Linux/macOS local runtime not verified on this machine. npm on this machine reported blocked esbuild install scripts; CI should be monitored. Tauri capabilities/CSP are minimal baseline and must be reviewed as features are added.
- Git state: `main` tracks `origin/main`. Latest pushed commit before this task: `ed08949` (`docs: bootstrap repository documentation and record repo URL`). Uncommitted M0-T1 scaffold changes are present locally.

## M0-T1 implementation summary

### What was added
- Root Cargo workspace (`Cargo.toml`) with members: `crates/shared`, `crates/domain`, `crates/application`, `crates/infrastructure`, `apps/desktop/src-tauri`.
- Minimal Rust crates:
  - `studio-shared`: typed `AppError`/`ErrorCode`/`AppResult` boundary primitives.
  - `studio-domain`: `HealthStatus` domain value (no Tauri/SQLx/HTTP/UI deps).
  - `studio-application`: `get_health()` use case (depends on domain/shared).
  - `studio-infrastructure`: safe structured logging init (`tracing`), no secrets/doc-content logging.
- Tauri 2 desktop shell (`apps/desktop/src-tauri`): thin `get_health` command, typed error return, least-privilege default capability (`core:default`), minimal window config, placeholder icons.
- React+TypeScript frontend (`apps/desktop`, Vite, npm): typed Tauri API wrapper (`src/lib/tauri.ts`), 3-region resizable workspace shell (source/docs panel, editor canvas, AI/tools panel) using design tokens; no fake document/AI behavior.
- Tooling/config: `.editorconfig`, `rustfmt.toml`, `.gitignore` updates, GitHub Actions CI (`.github/workflows/ci.yml`) for Rust + frontend on Windows/macOS/Linux.

### Explicitly not implemented (by design)
- Document import/edit/save/reopen/export, SQLite/migrations, provider config, jobs, OCR/PDF/DOCX/PPTX, real project tree, network/AI calls.

### Blockers / decisions
- Package manager confirmed for M0 scaffold: **npm** (lockfile committed when staging this task).
- CI must be watched on first push (Linux WebKit/GTK deps + npm behavior differences).
- Before M1: define SQLite migration/ID/timestamp conventions and add migration harness.
