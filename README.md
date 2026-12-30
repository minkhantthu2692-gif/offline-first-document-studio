# Offline-First Document Studio

A cross-platform, offline-first desktop document workspace with optional BYOK AI.

> Project status: architecture + engineering bootstrap. This repository is the foundation for implementation; it is not a completed production application.

## Product principles
- Core document workflows work offline and without an AI provider.
- Local-first storage: SQLite metadata and filesystem assets.
- Preserve source files; export new files by default.
- Format-specific adapters; do not force every format into a lossy universal representation.
- AI is optional, explicitly authorized, and isolated behind provider interfaces.
- Background work is durable, resumable, observable, and safe after crashes.
- Cross-platform support: Windows, macOS, Linux.

## Initial stack
- Desktop shell: Tauri 2
- Backend: Rust workspace / modular monolith
- Frontend: React + TypeScript
- Editor: TipTap / ProseMirror hybrid
- Local database: SQLite (SQLx candidate)
- Local assets: filesystem
- Secrets: OS credential store / Keychain integration
- Tests: Rust unit/integration, frontend tests, E2E, document fidelity and recovery fixtures

## Repository map
- `apps/desktop`: Tauri + React desktop application
- `crates/`: Rust domain, application, infrastructure and feature crates
- `migrations/sqlite`: database migrations
- `docs/`: product, architecture, database, design, feature and release documentation
- `prompts/`: reusable AI coding-agent prompts
- `tests/`: fixtures and test strategy
- `scripts/`: local development helpers

## Start here
1. Read `AGENTS.md`.
2. Read `docs/PROJECT_STATUS.md` and `docs/ROADMAP.md`.
3. Read the ADRs in `docs/decisions/`.
4. Execute one task at a time using `prompts/00_TASK_PROTOCOL.md`.
5. Do not claim a feature is complete until its acceptance criteria and tests pass.

## GitHub repository
Replace `https://github.com/REPLACE_WITH_OWNER/REPLACE_WITH_REPOSITORY.git` in `docs/GITHUB_SETUP.md` after creating the repository.

## Current implementation status
The bootstrap contains architecture contracts, task prompts, a starter Rust workspace and frontend skeleton. Feature implementation must proceed milestone by milestone.
