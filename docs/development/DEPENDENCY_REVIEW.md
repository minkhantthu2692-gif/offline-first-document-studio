# Dependency Review Checklist

Before adding any third-party dependency, record a short review. Do not add dependencies with unknown license/maintenance status.

## Required checks
- Purpose: what problem does it solve? Is there an existing dependency/std API that is enough?
- License: SPDX identifier, compatibility with MIT project license, notice requirements.
- Maintenance: last release/activity, issue responsiveness, bus factor.
- Security: known advisories, install scripts, runtime network behavior.
- Size/footprint: bundle/binary impact, transitive deps count.
- Platform support: Windows/macOS/Linux (and Tauri/WebView constraints where relevant).
- Offline behavior: no required telemetry/network for core use.
- API fit: matches our architecture (no business logic leakage into UI; adapters behind ports).

## Review record template
- Package:
- Version (candidate):
- License:
- Source/repo:
- Why needed:
- Alternatives considered:
- Risks:
- Decision: pending / approved / rejected
- Reviewer/date:

## Pending reviews

### Editor markdown bridge (M2, ADR 0001)
- Candidate packages (to verify): TipTap/ProseMirror packages for React markdown editing/serialization.
- Status: **pending** (do not add to package.json/Cargo.toml until reviewed).
- Evidence record: `docs/development/dependency-reviews/2026-03-11-tiptap-markdown-bridge.md`
- Notes to verify:
  - Exact packages needed (minimal set).
  - License for each package and transitive deps (including `@tiptap/core`, `@tiptap/pm`).
  - Markdown round-trip support for MVP constructs.
  - Bundle size/peer dependency impact.
  - Maintenance/activity and markdown extension limitations.

### Format adapters (M2/M3, ADR 0002)
- Candidate packages (to evaluate, no install yet): HTML/DOM sanitization+parsing, DOCX parse/write, PDF text extraction/rendering, PPTX parsing.
- Status: **pending** (do not add until reviewed).
- Notes to verify:
  - Offline-only operation (no network/service dependency).
  - License compatibility (MIT project).
  - Fidelity/limitations for supported constructs.
  - Security (malformed file handling, zip/xml bombs, script sanitization for HTML).
  - Bundle/binary impact and maintenance.
