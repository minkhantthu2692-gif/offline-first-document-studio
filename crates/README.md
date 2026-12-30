# Rust Workspace

Planned crate boundaries (create as milestones require):
- `domain`: entities, value objects, invariants, state machines
- `application`: use cases and ports
- `infrastructure`: SQLite, filesystem, keychain, HTTP implementations
- `document-model`: source/semantic/layout types
- `document-import` / `document-export`: adapter orchestration
- `ai-core` / `ai-providers` / `ai-jobs`: provider capabilities and durable jobs
- `translation` / `translation-memory`
- `ocr` / `image-processing`
- `audio-core` / `tts`
- `backup` / `shared`

Do not create empty crates merely to inflate the tree. Add a crate when a real boundary and tests exist.
