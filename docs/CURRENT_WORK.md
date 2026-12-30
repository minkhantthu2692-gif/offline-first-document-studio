# Current Work

- Date: 2026-03-11
- Current milestone: M0 — engineering foundation.
- Current task: Architecture/toolchain/repo assessment (pre-implementation).
- Last completed: Initial repository documentation and scaffold (docs, ADRs, prompts, placeholder directories, .gitignore, MIT LICENSE). No application code or Git history exists.
- Next task (recommended): M0 bootstrap — confirm owner-approved toolchain/package-manager choices, initialize Git repo, then scaffold Rust workspace + Tauri 2 + React/TypeScript desktop app with minimal shell and CI.
- Tests run: none (no code/toolchain scaffold to test yet).
- Known risks: Rust/Tauri Windows toolchain not present on this machine; no git repo/remote configured locally (remote URL is now recorded); Tauri/React/Rust dependency selection and license audit still required; PDF/DOCX/PPTX engine maturity/licensing unknown; cross-platform WebView/runtime differences (WebView2 on Windows, WebKitGTK on Linux); OOXML/PDF fidelity scope can expand if not constrained.
- Git state: **not a git repository**. No commits, no remote configured, no branch. Owner-provided remote URL: `https://github.com/minkhantthu2692-gif/offline-first-document-studio.git` (recorded in `docs/GITHUB_SETUP.md`; not added to git).

## Assessment summary (2026-03-11)

### Repository state
- Workspace contains documentation/bootstrap scaffold only: `AGENTS.md`, `README.md`, `LICENSE` (MIT), `.gitignore`, `docs/`, `prompts/`, `apps/desktop/` (README + .gitkeep), `crates/` (README + .gitkeep), `migrations/sqlite/` (README + .gitkeep), `scripts/` (README + .gitkeep), `tests/fixtures/` (.gitkeep) + `tests/README.md`.
- No source code, no Cargo workspace, no `package.json`, no Tauri config, no CI workflows, no migrations, no test fixtures, no scripts.
- No existing feature implementation to preserve; no unrelated user work detected.

### Toolchain assessment (this machine)
- Present: Windows 11 Pro x64 (10.0.26300), Git (`C:\Program Files\Git\cmd\git.exe`), Node.js `v24.21.0`, npm `12.2.0`, corepack, Python 3.12.
- Missing/not on PATH: `cargo`, `rustc`, `rustup`, `tauri`/`cargo-tauri`, `pnpm`, `yarn`, `cmake`.
- Not detected in common locations: `%USERPROFILE%\.cargo\bin`, Visual Studio/MSVC Build Tools (`cl.exe`/`link.exe`), WebView2 runtime directories checked by quick probe (not definitive; WebView2 may still be present via system install).
- Implication: M0 cannot be fully built/verified locally until Rust + Windows C++ build prerequisites + WebView2 are installed and confirmed.

### Architecture/prerequisite gaps for M0
- Git not initialized; remote URL is recorded (`docs/GITHUB_SETUP.md`) but remote not added (owner approval required before any git init/remote/commit/push action).
- No Rust workspace/Cargo.toml, crate boundaries, or shared lint/format config.
- No Tauri 2 app scaffold or capability/permission baseline.
- No React/TypeScript/Vite (or chosen bundler) scaffold, package manager selection, or lockfile.
- No CI workflow (`.github/workflows`) for fmt/clippy/test/build smoke on Windows/macOS/Linux.
- No typed error/logging baseline, no Tauri command layer, no frontend shell.
- No migration framework/bootstrap, no test harness, no fixture policy enforcement beyond docs.
- Dependency/license audit not started (required before adding third-party document/PDF/OCR engines).

### Blockers / decisions needed before implementation
- Confirm package manager for JS/TS (`npm` available; `pnpm` preferred by many Tauri setups but not installed; corepack present).
- Install/confirm Rust stable toolchain (MSVC target on Windows) + Tauri prerequisites (VS Build Tools C++ workload, WebView2).
- Confirm when to initialize git and add the recorded remote (`https://github.com/minkhantthu2692-gif/offline-first-document-studio.git`) (user approval required for any git init/remote/commit/push actions).
- Confirm initial crate naming/layout and whether to use SQLx (candidate) during M1 (decision can be deferred until storage task, but DB conventions must be settled before first migration).

### Cross-platform risks (early)
- WebView differences: Edge WebView2 (Windows) vs WKWebView (macOS) vs WebKitGTK (Linux) for editor/preview behavior.
- Tauri v2 permission/capability model must be least-privilege from the start (rework risk if broad defaults used).
- Filesystem semantics differ (path casing, separators, atomic rename behavior, temp dirs, permissions, long paths on Windows).
- Native dependency/toolchain friction (MSVC build tools, Linux WebKitGTK/system libs, macOS signing/notarization later).
- Font/rendering differences affect document layout fidelity and screenshot/golden tests.
- CI must run on all three OSes early to avoid Windows-only assumptions.

### M0 execution plan (proposed)
1. **Preflight (owner-approved):** confirm toolchain install plan + package manager + git init/remote timing.
2. **Repo/tooling bootstrap:** initialize Git (if approved), add workspace root files (`Cargo.toml` workspace, `rustfmt.toml`, `clippy` config, `.editorconfig` as needed), choose JS package manager and scaffold `apps/desktop`.
3. **Tauri + frontend scaffold:** create minimal Tauri 2 app with React+TS, strict TS config, lint/format scripts, thin command boundary, safe logging/error boundary.
4. **Minimal shell:** implement 3 resizable panels (source tree / editor canvas / AI-tools sidebar) using design tokens only; no fake feature behavior.
5. **CI & smoke checks:** GitHub Actions for Windows/macOS/Linux running fmt/lint/test/build checks appropriate to installed components.
6. **Docs/status update:** record commands/results, risks, and next task; stop for commit/push approval.

### Recommended next implementation task
- **M0-T1 (single vertical slice):** establish toolchain + initialize project scaffold (Rust workspace + Tauri 2 React/TS app) with buildable "hello shell" and no fake product features.
- Prerequisite before coding: user confirms Rust/VS Build Tools/WebView2 installation status or allows environment setup instructions; user confirms package manager (`npm` default available).
- Exit criteria for M0-T1: local dev/build commands documented and run where possible; CI workflow added; `docs/CURRENT_WORK.md`/status updated with exact results; no commit/push without approval.
