# ADR 0001: Markdown Editor Bridge (Proposed)

- Status: Proposed
- Date: 2026-03-11
- Related milestone: M2 (Document model and editor)

## Context
The desktop app currently uses a plain textarea for markdown editing with local SQLite save/autosave/version snapshots. The roadmap requires a hybrid editor based on TipTap/ProseMirror with dedicated format adapters, while preserving offline-first behavior and safe handling of unsupported structures.

We need a markdown-first bridge that improves editing without locking the system into markdown-only assumptions.

## Constraints
- Offline-first; no network required for editing.
- No new dependencies without license/size/maintenance review.
- Keep Tauri commands thin; document logic in Rust/domain/application where appropriate.
- Preserve source files by default; export creates new artifacts unless explicit overwrite is confirmed.
- Do not silently discard unsupported structures; unsupported features must be visible/reported.
- Keep frontend modular (feature boundaries, no god-components).

## Options
1. **Keep textarea + markdown preview (status quo)**
   - Pros: zero deps, simple, low risk.
   - Cons: poor rich-edit UX, no structured editing foundation.

2. **TipTap/ProseMirror markdown bridge (recommended direction)**
   - Pros: aligns with roadmap; structured editor model; extension path for future formats.
   - Cons: dependency surface/license review needed; markdown round-trip fidelity must be tested.

3. **Custom contenteditable/editor**
   - Pros: control.
   - Cons: high risk/cost; poor fit for MVP timeline.

## Proposed decision
Adopt Option 2 in a minimal markdown-first slice after dependency/license review.

## Planned minimal slice (when approved)
- Add TipTap/ProseMirror packages (license-reviewed) in `apps/desktop`.
- Create isolated editor component/feature module with markdown import/export bridge.
- Keep existing save/autosave/versioning backend unchanged.
- Add tests for markdown round-trip of supported MVP constructs (headings, paragraphs, lists, links, code fences, basic inline marks).
- Document unsupported constructs/fidelity limits in UI/docs.

## Open questions
- Exact TipTap markdown extension/package choice and license compatibility.
- Canonical markdown serialization rules (line endings, trailing newline, list style).
- How to represent unsupported markdown nodes safely during round-trip.

## Consequences
- Adds frontend dependencies and round-trip complexity.
- Enables a real M2 editor foundation without changing storage/contracts.
