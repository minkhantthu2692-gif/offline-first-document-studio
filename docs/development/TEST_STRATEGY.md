# Test Strategy

## Layers
- Rust unit tests for domain invariants, parsers, state machines and policies.
- Integration tests for SQLite repositories, filesystem atomicity and provider adapters (mocked).
- Frontend component and state tests.
- E2E tests for import/edit/save/reopen/export and task manager flows.
- Fidelity fixtures for DOCX/PPTX/PDF/HTML/Markdown/images.
- Recovery tests for crash/restart, interrupted writes, disk full and permissions.
- Offline tests with network disabled.

## Required failure scenarios
Invalid key, 403, 429 Retry-After, 5xx, timeout, dropped connection, ambiguous remote response, app crash during job, database busy/corrupt, disk full, permission denied, malformed archive, ZIP bomb, unsupported format.

## Benchmarks
Startup, import, open, editor responsiveness, autosave, PDF first page, export, SQLite query, OCR throughput and memory.
