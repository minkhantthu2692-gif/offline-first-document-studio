# Instructions for AI Coding Agents

## Mission
Build Offline-First Document Studio as a maintainable, secure, cross-platform desktop application. Treat this repository as the source of truth. Do not rely on previous chat history.

## Read before every task
1. `README.md`
2. `docs/PROJECT_STATUS.md`
3. `docs/ROADMAP.md`
4. Relevant architecture docs and ADRs
5. `prompts/00_TASK_PROTOCOL.md`

## Non-negotiable product constraints
- Offline-first: no network dependency for core local document operations.
- AI is optional. The app must remain useful with no provider configured.
- Never put API keys in SQLite, source code, logs, crash reports, or frontend storage. Store credentials in OS secure storage; persist only opaque references and safe metadata.
- Keep original imported files immutable by default. Export a new artifact unless the user explicitly confirms overwrite.
- Do not silently discard unsupported document structures. Preserve source references and report fidelity limitations.
- Use format-specific import/export adapters.
- All background jobs must have durable state, checkpoints, cancellation semantics, recovery behavior, and visible progress.
- Cross-platform behavior must be considered on Windows, macOS, and Linux.
- Follow design tokens; do not introduce arbitrary spacing, typography, radii, or colors.
- English first, localization-ready.
- Do not introduce cloud requirements into local workflows.

## Architecture rules
- Modular monolith. Domain -> Application -> Infrastructure dependency direction.
- Tauri commands are thin transport adapters. They validate/translate inputs and call application use cases.
- Business logic belongs in Rust crates, not Tauri command handlers or React components.
- Frontend features are modular. Avoid global god-components and cross-feature imports that bypass public APIs.
- Database access is behind repository interfaces/application ports.
- External providers are adapters behind capability-specific traits.
- Never make network calls from domain logic.
- Document source, semantic, and layout representations are distinct. Do not conflate PDF page geometry with editable semantic document structure.
- Use migrations for schema changes. Never edit an already-released migration; add a new migration.
- Use typed errors and structured safe logging. Never log secrets or full sensitive document contents.

## Background job requirements
- Persist job and item state before doing external work.
- Use explicit states: CREATED, QUEUED, RUNNING, PAUSED, RETRY_WAIT, COMPLETED, FAILED, CANCELLED, INTERRUPTED.
- Persist attempt records, checkpoints, progress, provider/model snapshot, and timestamps.
- Implement bounded retries with error classification and backoff; honor provider Retry-After where available.
- A remote request may have succeeded even if its response was lost. Never assume remote APIs are idempotent. Mark ambiguous outcomes and avoid duplicate local output.
- Pause/cancel must have documented semantics. Do not claim a running network request was cancelled if it cannot be interrupted.
- On startup, reconcile RUNNING jobs into recoverable INTERRUPTED/QUEUED states based on checkpoint safety.
- Resume must continue from the last committed local checkpoint.
- Provider/key/model switching must be explicit and recorded per attempt. Automatic paid-key failover requires user opt-in.
- Emit progress events with stable job/item IDs; UI must be able to reconstruct state from the database after missed events.

## Task execution protocol
For each task:
1. Inspect repository and current status. Do not overwrite unrelated work.
2. State the task scope and acceptance criteria in the task report.
3. Implement the smallest coherent vertical slice.
4. Add/update tests and docs.
5. Run formatting, linting, tests, and relevant build checks. Report exact commands and outcomes.
6. Review diff for secrets, accidental generated files, migration hazards, unsupported platform assumptions, and unrelated changes.
7. Update `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, and `docs/CURRENT_WORK.md`.
8. Stop and ask the user for explicit approval to commit and push. Do not commit, push, create a remote, or change Git history before approval.
9. After approval, commit only the reviewed task changes with a clear conventional commit message, then push to the configured branch. Report commit hash and push result.
10. If approval is denied or absent, leave changes uncommitted and provide next steps.

## Git safety
- Never run `git push --force` or rewrite shared history.
- Never add credentials, `.env` files, signing keys, private certificates, customer documents, or local databases.
- Do not assume the remote URL. Use the value in `docs/GITHUB_SETUP.md` after user replacement.
- Before push, verify branch, remote, staged diff, and clean/expected working tree.
- Ask before creating branches, tags, releases, or changing remote configuration.
- Commit and push are separate gated actions if the user asks for separate confirmation.

## Definition of Done
A task is done only when:
- acceptance criteria are met;
- relevant automated tests pass;
- errors/loading/empty/retry states are handled where applicable;
- offline behavior is tested where applicable;
- security/privacy implications are reviewed;
- docs and project status are updated;
- cross-platform implications are recorded;
- user receives a concise task report and commit/push approval request.

## Agent continuity
The repository is the source of truth. Keep `CURRENT_WORK.md`, ADRs, roadmap, tests, and Git history current. Do not rely on chat memory. If uncertain, inspect code and tests; do not invent existing functionality.
