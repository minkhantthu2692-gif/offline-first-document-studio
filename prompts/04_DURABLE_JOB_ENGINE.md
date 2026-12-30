# Task: Durable Background Job Engine

Implement the job state machine and persistence before provider-specific feature work.

Requirements:
- Persist jobs, items, attempts, checkpoints, progress and error classifications.
- Implement queue scheduling, pause, resume, cancel, retry and startup recovery.
- Use atomic local checkpoint commits.
- Define in-flight cancellation and ambiguous remote outcome semantics.
- Add bounded retry/backoff and Retry-After support.
- Make UI state reconstructable from DB after lost events.
- Add crash/restart and state-transition tests.
- No automatic paid provider/key failover without explicit user opt-in.
- Update docs and stop for commit/push approval.
