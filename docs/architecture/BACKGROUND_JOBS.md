# Durable Background Job Architecture

## Goals
Survive app restart, support pause/resume/retry/cancel, make progress observable, and prevent duplicate local output. The database is the source of truth; UI events are hints.

## Core entities
- Job: user intent, type, state, priority, created/updated timestamps, config snapshot.
- Job item: independently checkpointable unit (document, page, paragraph, image).
- Attempt: provider/model/key reference, start/end, status, classified error, retry delay, usage metadata.
- Checkpoint: last durable completed unit, cursor, safe intermediate output reference, schema version.
- Event: optional append-only audit/progress event; do not rely on events alone for recovery.

## States
`CREATED -> QUEUED -> RUNNING -> COMPLETED`
`RUNNING -> PAUSED | RETRY_WAIT | FAILED | CANCELLED | INTERRUPTED`
`PAUSED -> QUEUED`
`RETRY_WAIT -> QUEUED`
`INTERRUPTED -> QUEUED | FAILED | CANCELLED`

Terminal states: COMPLETED, FAILED, CANCELLED. Reopening an interrupted job requires a recovery policy.

## Checkpoint protocol
1. Persist job/item state and attempt intent.
2. Execute one bounded unit.
3. Validate response and output.
4. Write output to a temporary file or transaction.
5. Atomically commit output reference + checkpoint + item state.
6. Emit progress event after durable commit.

Never mark an item complete before its output and checkpoint are durable.

## External API ambiguity
A request can be accepted remotely while the client loses the response. Retrying may incur duplicate cost. Record `OUTCOME_UNKNOWN` where appropriate, show the user the uncertainty, and require a policy decision or safe reconciliation. Do not assert provider idempotency unless documented and tested.

## Pause/cancel semantics
- Queued jobs can pause/cancel immediately.
- Running local work checks cancellation at safe boundaries.
- In-flight HTTP calls may not be cancellable. Mark cancellation requested and reconcile the result before finalizing.
- Pause means no new unit starts; finish or safely abandon current unit according to adapter capability.

## Retry policy
- 401: credential invalid; no blind retry.
- 403: permission/model access; no blind retry.
- 429: honor Retry-After, bounded exponential backoff, allow user to select another key/provider.
- 5xx/network timeout: bounded retry with jitter; mark ambiguous request outcomes.
- Invalid request: fail fast and expose actionable error.
- Quota exhaustion: user-directed key/model/provider switch; automatic paid failover only with explicit opt-in.

## Startup recovery
At startup, scan nonterminal jobs. Reconcile stale RUNNING attempts. Resume only from durable checkpoints. Never replay an ambiguous remote call automatically without policy.

## Observability
Expose job state, item counts, current phase, safe progress, attempts, retry time, provider/model label, and user-actionable errors. Do not expose secrets or sensitive prompt payloads in logs.
