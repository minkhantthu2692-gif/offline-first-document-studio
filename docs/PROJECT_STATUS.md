# Project Status

## Phase
M1 local data/workspace foundation in progress (M1-T1 SQLite bootstrap landed locally). M0 baseline scaffold is in place. CI not yet proven on GitHub runners.

## Decisions already agreed
- Desktop application; Windows, macOS, Linux.
- Tauri 2 + Rust backend + React/TypeScript frontend.
- Modular monolith Rust workspace.
- Hybrid editor based on TipTap/ProseMirror with dedicated format adapters.
- Source + semantic + layout document representations.
- SQLite metadata and filesystem assets; cloud services may be added later behind ports.
- BYOK AI providers: Gemini, OpenRouter, Groq, generic OpenAI-compatible endpoints; future local/Ollama adapter.
- Dynamic model discovery; no hardcoded provider model catalog as source of truth.
- Secure credential storage via OS facilities.
- Durable resumable background jobs.
- Light/Dark/System, 10 palette families, optional blur, design tokens.
- English first, localization-ready.
- Public repository; MIT is the current license recommendation, subject to dependency/license audit.

## Implemented (M0 baseline)
- Rust workspace with minimal boundary crates (`shared`, `domain`, `application`, `infrastructure`) and a Tauri 2 desktop shell crate.
- Thin Tauri health command + typed error/result boundary + safe structured logging init.
- React+TypeScript (Vite, npm) frontend with typed Tauri invoke wrapper.
- Minimal 3-region resizable workspace shell (source/docs, editor canvas, AI/tools) using design tokens; no fake document/AI behavior.
- GitHub Actions CI workflow for Rust/frontend checks on Windows/macOS/Linux.

## Implemented (M1 local storage foundation)
- Documented DB conventions: ULID TEXT IDs, UTC RFC3339 TEXT timestamps, FK ON, WAL, busy timeout.
- Added `migrations/sqlite/0001_initial.sql` (baseline `projects` + `documents` schema/indexes/foreign keys).
- Added infrastructure SQLite bootstrap (`connect`/`run_migrations`/`initialize`) with integration tests for migration + FK enforcement + basic insert/query round trip.
- Added domain `Project`/`Document` models, application repository ports/use cases, and SQLite repository implementations with CRUD round-trip integration test.
- Wired Tauri app startup DB initialization (app data dir) and thin commands for project/document list/create/get.
- Minimal frontend workspace wiring to create/list/select local projects and documents (read-only document preview; no edit/save/import pipeline yet).

## Not yet implemented
Most product features. This bootstrap is not a claim that document editing, OCR, provider integrations, translation, image generation, TTS, or production installers are already functional.

## First vertical slice
Markdown import -> edit -> SQLite save -> app restart/reopen -> Markdown export.

## Current blockers
- GitHub remote is configured (`origin` -> `https://github.com/minkhantthu2692-gif/offline-first-document-studio.git`), but this M0-T1 scaffold is not committed/pushed yet (awaiting explicit approval).
- CI has not run on GitHub runners yet (cross-platform smoke still unproven).
- Dependency selection and license audit required before committing third-party document/PDF/OCR engines.
- Platform-specific packaging and signing credentials are not configured.
