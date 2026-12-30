# ADR-0005: Local-First Storage

Status: Accepted

Decision: SQLite metadata + managed filesystem assets. Cloud services are future adapters, not requirements for core workflows.

Consequences: Must implement backup, restore, orphan cleanup, atomic writes and schema migrations early.
