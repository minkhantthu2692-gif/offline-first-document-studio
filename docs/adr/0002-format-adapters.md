# ADR 0002: Document Format Adapter Strategy (Proposed)

- Status: Proposed
- Date: 2026-12-31
- Related milestones: M2/M3

## Context
The app currently supports Markdown import/export and local markdown editing. Roadmap requires Markdown, HTML, DOCX, PDF, PPTX, and image adapters with fidelity reporting and no silent data loss.

## Constraints
- Offline-first for core local workflows.
- No dependency additions without license/maintenance/security review.
- Preserve original imported source files by default; export creates new artifacts.
- Do not silently discard unsupported structures; report fidelity limitations.
- Keep format-specific adapters behind application ports (domain/application independent of libraries).
- Tauri commands remain thin.

## Decision direction (proposed)
Use a format-adapter interface per format family:
- `import`: source file -> source artifact metadata + semantic document + fidelity report.
- `export`: semantic document (+ options) -> new output file + fidelity report.
- `capabilities`: declares supported/unsupported structures for UI/reporting.

Initial rollout order:
1. Markdown (done, baseline)
2. HTML (small, text/structure mapping)
3. DOCX (common editable format; requires dependency review)
4. PDF (view/text extraction first; editable semantic mapping limited)
5. PPTX/image (later; likely export/render/OCR-specific flows)

## Fidelity rules
- Every import/export produces a structured fidelity report (supported, degraded, unsupported).
- Unsupported content must be surfaced in UI and logs (safe metadata only).
- Original source path/hash is retained; derived output is separate.

## Dependency policy
- Evaluate candidate libraries per format in `docs/development/DEPENDENCY_REVIEW.md` before install.
- Prefer permissive licenses compatible with MIT and maintained packages.
- Avoid libraries requiring network services for core conversion.

## Consequences
- More upfront design work, but avoids format logic leaking into UI/domain.
- PDF/DOCX/PPTX will have explicit limitations; full fidelity is not assumed.
