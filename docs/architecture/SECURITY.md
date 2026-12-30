# Security and Privacy

- Store API credentials in OS secure storage. SQLite stores opaque credential references only.
- Never log secrets, authorization headers, full prompts, or document text by default.
- Ask explicit consent before sending document content to a remote AI provider.
- Validate file signatures, sizes, archive paths, decompression limits, and media types.
- Defend ZIP/OOXML extraction against path traversal and decompression bombs.
- Sanitize imported HTML before rendering.
- Use Tauri least-privilege capabilities.
- Keep imported originals immutable by default.
- Provide backup/restore and clear retention rules for temporary files.
- SQLite is not encrypted by default; document this and evaluate optional encryption based on threat model.
- Audit dependencies, licenses, native binaries, OCR models, fonts, and PDF engines before release.
- Use HTTPS/TLS for remote providers.
- Release builds should be signed where platform requirements permit.
