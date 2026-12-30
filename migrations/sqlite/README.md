# SQLite migrations

Ordered, immutable SQL migrations live here.

## Conventions
- Naming: `NNNN_description.sql` (zero-padded sequence).
- IDs: ULID `TEXT` primary keys.
- Timestamps: UTC RFC 3339 `TEXT` (e.g. `2026-03-11T00:00:00Z`).
- Foreign keys: must be enabled per connection (`PRAGMA foreign_keys = ON`).
- Journal mode: WAL preferred for local app DB.

## Rules
- Never edit a released migration; append a new migration instead.
- Test migrations on fresh DBs and upgrade paths.
- Keep schema changes transactional where SQLite allows.

## Current migrations
- `0001_initial.sql` — baseline `projects` and `documents` tables.
- `0002_document_versions.sql` — minimal `document_versions` snapshots (created on document content updates).
