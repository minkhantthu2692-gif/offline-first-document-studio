# ADR-0001: Tauri 2 and Rust

Status: Accepted

Context: Cross-platform desktop distribution with a strong local backend and optional remote AI.

Decision: Use Tauri 2, Rust backend, React/TypeScript frontend.

Consequences: Small native shell and Rust ownership of domain/persistence. Must manage WebView differences, Tauri permissions, native packaging and platform-specific testing.
