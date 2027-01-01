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
- Frontend workspace wiring to create/list/select local projects and documents.

## Implemented (M1/M2 markdown vertical-slice foundation)
- Markdown document content save/load (local SQLite) with autosave + dirty state.
- TipTap/ProseMirror markdown editor bridge (`StarterKit` + `@tiptap/markdown`) replacing textarea (MVP; round-trip fidelity still needs manual/targeted tests).
- Markdown import/export via Tauri dialog/file adapters (export defaults to new file; no overwrite by default).
- Document rename/delete, source metadata display, last-workspace selection restore (local UI state).
- Document version snapshots on content change (`0002_document_versions.sql`), unchanged-save skip, version list/count, restore (non-destructive), and basic retention cap (latest 50 per document).
- Manual QA checklist: `docs/development/MANUAL_QA.md`.

## Not yet implemented
Most product features. Markdown vertical slice is functional at code/check level; manual desktop QA was user-reported as passing (no detailed in-repo artifact). No AI providers, OCR, PDF/DOCX/EPUB semantic editing, translation, TTS, image generation, or production installers.

## First vertical slice
Markdown import -> edit -> SQLite save -> app restart/reopen -> Markdown export. (Code path implemented; user-reported manual desktop QA pass.)

## Current blockers
- TipTap markdown editor bridge GUI smoke was user-reported as passing (including recent toolbar/filter/count/switch fixes), but no detailed per-step QA artifact was recorded in-repo.
- TipTap editor chunk is still heavy (~485 kB JS / ~155 kB gzip, lazy-loaded); further optimization/code-splitting may be needed.
- CI has not been fully confirmed green on GitHub runners for latest slices.
- Dependency/license review is recorded for initial TipTap set, but full transitive lockfile/license audit is still pending.
- Platform-specific packaging and signing credentials are not configured.
