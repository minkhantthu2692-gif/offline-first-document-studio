# Database Design (Logical)

SQLite stores metadata, indexes, durable job state, settings, and references to filesystem assets. Large binaries remain in the filesystem.

## Candidate tables
- `projects`
- `documents`
- `document_sources`
- `document_versions`
- `document_nodes`
- `document_assets`
- `ai_providers`
- `ai_credentials` (opaque OS-secret reference only)
- `ai_models` (discovery cache, not canonical hardcoded catalog)
- `ai_jobs`
- `ai_job_items`
- `ai_job_attempts`
- `ai_job_checkpoints`
- `ai_usage_records`
- `translation_memory`
- `translation_history`
- `notes`
- `note_tags`
- `prompt_templates`
- `audio_tasks`
- `generated_images`
- `app_settings`
- `recent_items`
- `backup_records`

## Conventions (M1 baseline)

- **Identifiers:** ULID strings (26 chars, Crockford Base32, lexicographically sortable) stored as `TEXT` primary keys. Generated in application/infrastructure code; DB treats as opaque TEXT.
- **Timestamps:** UTC RFC 3339 / ISO-8601 strings (`YYYY-MM-DDTHH:MM:SSZ`) stored as `TEXT`.
- **Booleans:** SQLite integers (`0`/`1`) with `CHECK` constraints where useful.
- **Foreign keys:** enabled per connection (`PRAGMA foreign_keys = ON`).
- **Journal mode:** WAL preferred for local app DB (`PRAGMA journal_mode = WAL`) with normal synchronous default unless a durability decision is revisited.
- **Busy timeout:** configured per connection (default baseline 5000ms).
- **Migrations:** ordered SQL files in `migrations/sqlite/` (`NNNN_description.sql`). Immutable after release; append new migrations only. Fresh-DB and upgrade-path tests required.

## Rules
- Use ULID identifiers consistently (documented above).
- Use UTC RFC 3339 timestamps consistently.
- Foreign keys enabled and indexed.
- Transactions for multi-table state transitions.
- Migrations are additive and tested against both fresh and previous schema versions.
- Avoid storing secrets or raw credential values.
- Keep filesystem writes atomic via temp + rename where supported.
- Define orphan cleanup and crash recovery before implementing deletion.
