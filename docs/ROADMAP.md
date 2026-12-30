# Roadmap

## M0 — Engineering foundation
- Rust workspace, Tauri 2, React/TypeScript, CI, formatting, linting, typed errors, logging.
- Cross-platform dev/build smoke checks.

## M1 — Local data and workspace
- SQLite migrations, repositories, project/document CRUD, local file storage.
- Import pipeline with validation, hashing, temp staging and atomic metadata commit.
- Recovery and backup foundation.

## M2 — Document model and editor
- Source/semantic/layout models, stable node IDs, source references.
- Markdown first vertical slice, editor bridge, autosave, version history.
- Resizable three-panel workspace and persisted panel dimensions.

## M3 — Import/export
- Markdown, HTML, DOCX, PDF, PPTX, image adapters.
- Fidelity fixture suite; unsupported-content reporting.
- Preserve original source and export new output by default.

## M4 — PDF, OCR and image preprocessing
- PDF viewing/rendering and annotations.
- OCR text extraction, confidence, page regions, deskew/crop/denoise.
- Optional user-triggered image repair and OCR.

## M5 — AI infrastructure
- BYOK provider adapters, secure credentials, dynamic model discovery.
- Capability metadata, multiple keys, usage tracking, prompt snapshots.
- Manual model entry for providers without discovery.

## M6 — Durable background jobs
- Queue, pause/resume/cancel/retry, checkpoints, startup recovery.
- Rate-limit handling, provider/key/model switch, ambiguous outcome handling.
- Job manager UI and event/state reconciliation.

## M7 — AI workspace tools
- Rewrite, grammar, quick translation, cleanup, assistant, OCR text cleaner.
- Translation memory/cache and token-aware context selection.

## M8 — Secondary tools
- Whole-document translation, notes, image generation, TTS/document reader.
- Implement only after core job and provider foundations are reliable.

## M9 — Production release
- Windows MSI/NSIS, macOS DMG/APP, Linux AppImage/DEB.
- Signing/notarization, SBOM, license audit, crash/recovery QA, release channels.

## Priority
P0: offline workspace, storage, save/reopen/recovery, document model, Markdown path, security.
P1: format fidelity, OCR, AI provider and job infrastructure.
P2: AI tools, document translation, TTS, image generation.
P3: cloud sync, collaboration, local model orchestration.
