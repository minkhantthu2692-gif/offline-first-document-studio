# Dependency Review: TipTap Markdown Bridge (M2)

- Date: 2026-03-11 (web evidence fetched)
- Status: **PENDING** (no packages added)
- Related: `docs/adr/0001-editor-markdown-bridge.md`

## Scope
Minimal markdown-first editor bridge for the existing desktop app (React 19 + Vite + Tauri). No dependency added in this review.

## Candidate packages (evidence)

| Package | Candidate version (npm) | License (npm) | Source | Notes |
|---|---:|---|---|---|
| `@tiptap/react` | 3.35.3 | MIT | https://github.com/ueberdosis/tiptap / https://www.npmjs.com/package/%40tiptap/react | React bindings; peer deps include React ^17/^18/^19. |
| `@tiptap/starter-kit` | 3.35.3 | MIT | https://github.com/ueberdosis/tiptap / https://www.npmjs.com/package/@tiptap/starter-kit | Convenience bundle; pulls many extensions (review transitive surface before adopting). |
| `@tiptap/markdown` | 3.35.3 | MIT | https://github.com/ueberdosis/tiptap / https://www.npmjs.com/package/%40tiptap/markdown | Markdown parser/serializer for TipTap; depends on `marked ^17.0.1`; peers `@tiptap/core` + `@tiptap/pm`. |
| `@tiptap/core` (peer/required) | 3.35.3 (align with above) | MIT (verify on npm before add) | https://github.com/ueberdosis/tiptap | Required core; version must match ecosystem. |
| `@tiptap/pm` (peer/required) | 3.35.3 (align with above) | MIT (verify on npm before add) | https://github.com/ueberdosis/tiptap | ProseMirror bundle; version must match ecosystem. |

## Official docs reviewed
- https://tiptap.dev/docs/editor/markdown/getting-started/installation
- https://tiptap.dev/docs/editor/markdown
- https://tiptap.dev/docs/editor/extensions/functionality/starterkit
- https://tiptap.dev/blog/release-notes/introducing-bidirectional-markdown-support-in-tiptap

## Findings (factual)
- TipTap markdown support is provided by official `@tiptap/markdown` and uses MarkedJS.
- Tiptap docs state markdown extension is an "early release" and lists limitations (comments not supported; table cells allow only one child node).
- Packages above are published under MIT (per npm pages fetched).
- `@tiptap/starter-kit` is convenient but adds a broad extension set; minimal explicit extensions may be preferable for MVP surface control.

## Risks / open items
- Markdown round-trip fidelity must be tested for supported MVP constructs (headings, lists, links, code fences, inline marks).
- "Early release" markdown extension may have edge cases; unsupported constructs must not be silently dropped.
- Need to decide minimal package set (starter-kit vs explicit extensions) after confirming required nodes/marks.
- Verify `@tiptap/core` and `@tiptap/pm` npm license/metadata at add time (not fetched in this pass).
- Verify transitive dependency/licenses and bundle impact during actual install proposal (`npm` lockfile diff + license scan).
- Confirm no runtime network/telemetry behavior in selected packages.

## Decision
- **Pending.** Do not add dependencies yet.
- Next step: choose minimal package set, verify `core`/`pm` metadata, run install in a controlled branch/slice, review lockfile/license/bundle impact, then implement markdown bridge behind isolated editor component.