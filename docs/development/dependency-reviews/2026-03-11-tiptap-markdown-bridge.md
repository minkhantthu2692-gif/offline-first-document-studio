# Dependency Review: TipTap Markdown Bridge (M2)

- Date: 2026-03-11 (initial), updated 2027-01-01 (metadata verification)
- Status: **PENDING** (no packages added; install requires explicit approval)
- Related: `docs/adr/0001-editor-markdown-bridge.md`

## Scope
Minimal markdown-first editor bridge for the existing desktop app (React 19 + Vite + Tauri). No dependency added in this review.

## Candidate packages (npm metadata verified via `npm view`, no install)

| Package | Candidate version | License | Direct deps / peers (summary) | Unpacked size (npm) | Source |
|---|---:|---|---|---:|---|
| `@tiptap/core` | 3.35.3 | MIT | peer `@tiptap/pm@3.35.3` | ~3.17 MB | https://github.com/ueberdosis/tiptap |
| `@tiptap/pm` | 3.35.3 | MIT | prosemirror-* packages (`view/model/state/keymap/tables/history/commands/...`) | ~14.5 KB | https://github.com/ueberdosis/tiptap |
| `@tiptap/react` | 3.35.3 | MIT | peers include `react`/`react-dom`/^17-19 and `@tiptap/core/pm`; deps `fast-equals`, `use-sync-external-store` | ~579 KB | https://github.com/ueberdosis/tiptap |
| `@tiptap/starter-kit` | 3.35.3 | MIT | bundles 20+ `@tiptap/*` extensions at same version | ~52.6 KB (meta pkg) | https://github.com/ueberdosis/tiptap |
| `@tiptap/markdown` | 3.35.3 | MIT | dep `marked@^17.0.1`; peers `@tiptap/core/pm@3.35.3` | ~500 KB | https://github.com/ueberdosis/tiptap |
| `marked` (transitive of markdown) | 17.0.1 | MIT | no peer deps noted | ~423 KB | https://github.com/markedjs/marked |

## Official docs reviewed
- https://tiptap.dev/docs/editor/markdown/getting-started/installation
- https://tiptap.dev/docs/editor/markdown
- https://tiptap.dev/docs/editor/extensions/functionality/starterkit
- https://tiptap.dev/blog/release-notes/introducing-bidirectional-markdown-support-in-tiptap

## Findings (factual)
- TipTap markdown support is provided by official `@tiptap/markdown` and uses MarkedJS (`marked`).
- Tiptap docs state markdown extension is an "early release" and lists limitations (comments not supported; table cells allow only one child node).
- All candidate packages inspected are MIT licensed (npm metadata) and come from `ueberdosis/tiptap` monorepo.
- `@tiptap/starter-kit` is convenient but pulls many extensions; minimal explicit extension set is possible but requires care (undo/redo/history/list-keymap behavior).
- React 18/19 are within `@tiptap/react` peer range (desktop app currently uses React 18.3.1; compatible).

## Proposed minimal install set (for approval, NOT installed)
Option A (pragmatic MVP): `@tiptap/react @tiptap/core @tiptap/pm @tiptap/starter-kit @tiptap/markdown`
- Pros: matches official docs, fastest path, common markdown constructs covered.
- Cons: broader extension surface than strictly needed.

Option B (minimal surface): `@tiptap/react @tiptap/core @tiptap/pm @tiptap/markdown` + explicit extensions only.
- Pros: tighter control.
- Cons: easy to miss required behavior; slower.

Recommendation: **Option A for first markdown bridge spike**, then prune if size/surface becomes an issue.

## Risks / open items
- Markdown round-trip fidelity must be tested for MVP constructs (headings, paragraphs, lists, links, code fences, basic inline marks).
- "Early release" markdown extension may have edge cases; unsupported constructs must not be silently dropped.
- Need lockfile/transitive-license review during actual install proposal (`npm install --package-lock-only` or controlled install) before commit.
- Need bundle-size measurement after install (Vite build delta).
- Confirm no runtime network/telemetry behavior in selected packages (source review during install PR/slice).
- ProseMirror transitive packages are many but are standard TipTap/ProseMirror deps; licenses should be confirmed in lockfile review.

## Controlled install proposal result (Option A)
- Install executed (user-approved): `npm install @tiptap/react@3.35.3 @tiptap/core@3.35.3 @tiptap/pm@3.35.3 @tiptap/starter-kit@3.35.3 @tiptap/markdown@3.35.3 --save` in `apps/desktop`.
- Result: **53 packages added** (lockfile diff: 688 insertions / 4 deletions across `package.json` + `package-lock.json`).
- `npm audit --omit=dev`: **0 vulnerabilities**. Full audit reports 8 dev-toolchain vulnerabilities (vitest/vite/esbuild path) — pre-existing dev deps, not introduced by TipTap.
- `scripts/check.ps1`: **PASS** after install.
- Bundle note: production build still passes; TipTap not yet imported, so bundle-size impact is not measured until integration.
- Remaining before commit: review full transitive license list from lockfile if required, then implement bridge and commit as an approved slice.

## Decision
- **Install proposal executed (Option A) with explicit user approval.** Dependencies are currently present in working tree (uncommitted).
- Next step (needs explicit approval): commit/push this install + docs slice, then implement minimal markdown editor bridge component using TipTap.