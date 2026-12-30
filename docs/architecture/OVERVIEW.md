# Architecture Overview

## Shape
A modular monolith is preferred initially: one desktop app, one local database, one Rust process, clear internal boundaries. Avoid premature microservices.

## Dependency direction
`domain <- application <- infrastructure/adapters` in the sense that outer layers depend inward. Domain must not depend on Tauri, SQLx, HTTP clients, or UI frameworks.

## Layers
- Domain: entities, value objects, invariants, state machines.
- Application: use cases, ports, orchestration, policies.
- Infrastructure: SQLite/filesystem/OS keychain/provider implementations.
- Delivery: Tauri commands/events and React UI.

## Document architecture
Maintain distinct:
1. Source representation: original bytes, package members, source file metadata.
2. Semantic representation: paragraphs, headings, tables, runs, images, links, slide objects, OCR text.
3. Layout representation: pages, frames, coordinates, line breaks, rendering geometry.

A single universal representation must not erase format-specific data. Each adapter owns import/export mapping and fidelity reporting.

## Format boundaries
- DOCX/PPTX: OOXML package adapters; preserve unknown package parts where feasible.
- PDF: viewing, text extraction, annotation and reconstruction are separate capabilities. Do not promise Word-like arbitrary PDF editing.
- Markdown/HTML: semantic-first editing and round-trip tests.
- Images: source asset + optional OCR/preprocessing pipeline.

## Frontend
Feature folders own UI state and call typed backend APIs. Shared design tokens and primitives are centralized. Editor canvas is not the owner of persistence or AI job orchestration.

## Tauri
Commands are thin. Use least-privilege capabilities and explicit permissions. Avoid broad filesystem/shell access.
