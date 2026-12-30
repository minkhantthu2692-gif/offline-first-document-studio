# ADR-0004: Durable Background Jobs

Status: Accepted

Decision: Store job state, attempts and checkpoints in SQLite. Treat UI events as notifications, not truth. Resume from durable checkpoints.

Consequences: More state-machine and recovery testing. Remote API calls can have ambiguous outcomes; duplicate billing must be considered.
