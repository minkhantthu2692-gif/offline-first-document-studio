# Manual QA Checklist (MVP slices)

Run these checks on Windows first, then macOS/Linux when available. Record build/commit and pass/fail.

## Markdown vertical slice
- [ ] Launch app (`npm run tauri dev` from `apps/desktop` or built app).
- [ ] Create a project.
- [ ] Create a markdown document.
- [ ] Type content, confirm autosave status changes to saved.
- [ ] Close and reopen app; confirm project/document selection restores and content persists.
- [ ] Import a local `.md` file; confirm a new document is created (original file unchanged).
- [ ] Export selected document to a new `.md` path; confirm file contents match editor.
- [ ] Attempt export to an existing path; confirm app refuses overwrite.
- [ ] Delete a document; confirm it disappears from workspace and original source file (if any) is not deleted.
- [ ] Confirm no network/AI provider is required for any step above.

## Failure checks (when feasible)
- [ ] Read-only export target shows actionable error.
- [ ] Invalid import extension is rejected.
- [ ] App restart after save preserves last content.
