# Scripts

Reproducible local checks. Scripts fail loudly and do not perform destructive actions.

- `check.ps1` — Windows/PowerShell: runs Rust fmt/clippy/tests and desktop lint/test/build.
- `check.sh` — macOS/Linux: same checks.

Prerequisites: Rust toolchain (`cargo`), Node.js/npm, and platform prerequisites for Tauri when building desktop targets.
