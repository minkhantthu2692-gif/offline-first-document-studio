# ADR-0002: Modular Monolith

Status: Accepted

Decision: One application with clearly separated Rust crates and frontend feature modules. No microservices initially.

Consequences: Easier local transactions and deployment; boundaries and dependency rules must be enforced.
