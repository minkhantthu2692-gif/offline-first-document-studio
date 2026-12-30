# Task: Document Format Adapters

Implement one format at a time behind stable import/export interfaces.

Requirements:
- Preserve original source and report unsupported content.
- Start with Markdown and HTML; then DOCX, PDF, PPTX, images by milestone.
- OOXML archive extraction must defend against path traversal and decompression bombs.
- PDF viewing, annotation, text extraction and reconstruction must be separate capabilities.
- Add fidelity fixtures and semantic/rendered comparisons.
- Audit crate maturity and licenses before selecting native engines.
- Never claim lossless round-trip without evidence.
- Update docs and stop for commit/push approval.
