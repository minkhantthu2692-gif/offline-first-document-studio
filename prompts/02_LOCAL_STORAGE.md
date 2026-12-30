# Task: M1 Local Storage and Project Management

Implement SQLite + filesystem local persistence.

Requirements:
- Add migrations and repository interfaces.
- Add project/document metadata CRUD.
- Store binary assets in managed filesystem paths; DB stores references and metadata.
- Use transactions, foreign keys, indexes, busy timeout and suitable WAL policy.
- Implement safe import staging, signature/size validation, SHA-256, atomic move and crash cleanup.
- Add backup/restore design and tests.
- Verify offline operation with network disabled.
- Never store API keys in DB.
- Update docs and stop for commit/push approval.
