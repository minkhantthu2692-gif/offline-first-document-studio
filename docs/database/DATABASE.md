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

## Rules
- Use UUID/ULID identifiers consistently; choose one and document it.
- UTC timestamps in a consistent representation.
- Foreign keys enabled and indexed.
- Transactions for multi-table state transitions.
- Migrations are additive and tested against both fresh and previous schema versions.
- Avoid storing secrets or raw credential values.
- Keep filesystem writes atomic via temp + rename where supported.
- Define orphan cleanup and crash recovery before implementing deletion.
