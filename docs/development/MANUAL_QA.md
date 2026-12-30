# Manual QA Checklist (MVP slices)

Run these checks on Windows first, then macOS/Linux when available. Record build/commit and pass/fail.

## Markdown vertical slice
- [ ] Launch app (`npm run tauri dev` from `apps/desktop` or built app).
- [ ] Create a project.
- [ ] Create a markdown document.
- [ ] Type content, confirm autosave status changes to saved.
- [ ] Close and reopen app; confirm project/document selection restores and content persists.
- [ ] Rename a document; confirm title updates in list and editor header.
- [ ] Import a local `.md` file; confirm a new document is created (original file unchanged).
- [ ] Export selected document to a new `.md` path; confirm file contents match editor.
- [ ] Attempt export to an existing path; confirm app refuses overwrite.
- [ ] Delete a document; confirm it disappears from workspace and original source file (if any) is not deleted.
- [ ] Confirm no network/AI provider is required for any step above.

## Version history (M2 foundation)
- [ ] Edit and save a document; confirm version count/list updates.
- [ ] Save without changing content; confirm no duplicate version snapshot is created.
- [ ] Restore an older version; confirm editor content changes and a new snapshot is recorded (non-destructive).
- [ ] Create >50 saved content changes (or inspect DB) and confirm only latest 50 snapshots remain.
- [ ] Restart app; confirm versions remain available for the document.

## Failure checks (when feasible)
- [ ] Read-only export target shows actionable error.
- [ ] Invalid import extension is rejected.
- [ ] App restart after save preserves last content.
- [ ] Restore failure shows an actionable error and does not corrupt current document.
