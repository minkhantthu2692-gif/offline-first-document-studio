# Project Status

## Phase
Bootstrap / architecture baseline.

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

## Not yet implemented
Most product features. This bootstrap is not a claim that document editing, OCR, provider integrations, translation, image generation, TTS, or production installers are already functional.

## First vertical slice
Markdown import -> edit -> SQLite save -> app restart/reopen -> Markdown export.

## Current blockers
- GitHub remote is identified (`https://github.com/minkhantthu2692-gif/offline-first-document-studio.git`) but not added/configured locally; no commits/pushes have been made.
- Dependency selection and license audit required before committing third-party document/PDF/OCR engines.
- Platform-specific packaging and signing credentials are not configured.
