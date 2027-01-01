import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { open, save } from "@tauri-apps/plugin-dialog";

const MarkdownEditor = lazy(() =>
  import("../editor/MarkdownEditor").then((m) => ({ default: m.MarkdownEditor }))
);
import {
  countDocumentVersions,
  createDocument,
  createProject,
  deleteDocument,
  exportMarkdown,
  getHealth,
  importMarkdown,
  listDocumentVersions,
  listDocuments,
  listProjects,
  renameDocument,
  restoreDocumentVersion,
  updateDocumentContent,
  type Document,
  type DocumentVersion,
  type Project,
} from "../../lib/tauri";

type DragTarget = "left" | "right" | null;

const MIN_PANEL = 180;
const MAX_PANEL = 520;
const DEFAULT_LEFT = 260;
const DEFAULT_RIGHT = 320;
const STORAGE_KEY = "studio.workspace.selection.v1";

function clampWidth(value: number): number {
  return Math.min(MAX_PANEL, Math.max(MIN_PANEL, value));
}

export function WorkspaceShell() {
  const [leftWidth, setLeftWidth] = useState(DEFAULT_LEFT);
  const [rightWidth, setRightWidth] = useState(DEFAULT_RIGHT);
  const [dragging, setDragging] = useState<DragTarget>(null);
  const [healthLabel, setHealthLabel] = useState("Checking backend...");
  const [projects, setProjects] = useState<Project[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [editorContent, setEditorContent] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [newDocumentTitle, setNewDocumentTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [versionCount, setVersionCount] = useState<number | null>(null);
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [docFilter, setDocFilter] = useState("");
  const dragRef = useRef<{ target: DragTarget; startX: number; startWidth: number } | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const refreshProjects = useCallback(async (preferredProjectId?: string | null) => {
    const nextProjects = await listProjects();
    setProjects(nextProjects);
    const storedProjectId = window.localStorage.getItem(STORAGE_KEY + ".projectId");
    const nextSelected =
      preferredProjectId && nextProjects.some((p) => p.id === preferredProjectId)
        ? preferredProjectId
        : storedProjectId && nextProjects.some((p) => p.id === storedProjectId)
          ? storedProjectId
          : nextProjects[0]?.id ?? null;
    setSelectedProjectId(nextSelected);
    return nextSelected;
  }, []);

  const refreshVersions = useCallback(async (docId: string | null) => {
    if (!docId) {
      setVersions([]);
      setVersionCount(null);
      return;
    }
    try {
      const [count, items] = await Promise.all([
        countDocumentVersions(docId),
        listDocumentVersions(docId, 10),
      ]);
      setVersionCount(count);
      setVersions(items);
    } catch {
      setVersions([]);
      setVersionCount(null);
    }
  }, []);

  const refreshDocuments = useCallback(async (projectId: string | null, preferredDocId?: string | null) => {
    if (!projectId) {
      setDocuments([]);
      setSelectedDocument(null);
      setEditorContent("");
      setVersions([]);
      setVersionCount(null);
      return;
    }
    const docs = await listDocuments(projectId);
    setDocuments(docs);
    const storedDocId = window.localStorage.getItem(STORAGE_KEY + ".documentId");
    const next =
      (preferredDocId && docs.find((d) => d.id === preferredDocId)) ||
      (selectedDocument && docs.find((d) => d.id === selectedDocument.id)) ||
      (storedDocId && docs.find((d) => d.id === storedDocId)) ||
      docs[0] ||
      null;
    setSelectedDocument(next);
    setEditorContent(next?.content_markdown ?? "");
    setIsDirty(false);
    await refreshVersions(next?.id ?? null);
  }, [refreshVersions, selectedDocument]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const health = await getHealth();
        if (active) setHealthLabel(`${health.status} · v${health.version}`);
      } catch {
        if (active) setHealthLabel("Frontend shell active (backend not connected)");
      }
      try {
        const projectId = await refreshProjects();
        if (active) await refreshDocuments(projectId);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load local workspace");
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      window.localStorage.setItem(STORAGE_KEY + ".projectId", selectedProjectId);
    } else {
      window.localStorage.removeItem(STORAGE_KEY + ".projectId");
    }
    void (async () => {
      try {
        await refreshDocuments(selectedProjectId);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load documents");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId]);

  const onPointerMove = useCallback((event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = event.clientX - drag.startX;
    if (drag.target === "left") setLeftWidth(clampWidth(drag.startWidth + delta));
    else if (drag.target === "right") setRightWidth(clampWidth(drag.startWidth - delta));
  }, []);

  const stopDragging = useCallback(() => {
    dragRef.current = null;
    setDragging(null);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
  }, [onPointerMove]);

  const startDragging = (target: Exclude<DragTarget, null>) => (event: React.PointerEvent) => {
    event.preventDefault();
    dragRef.current = { target, startX: event.clientX, startWidth: target === "left" ? leftWidth : rightWidth };
    setDragging(target);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
  };

  useEffect(() => () => {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
  }, [onPointerMove, stopDragging]);

  useEffect(() => {
    if (selectedDocument?.id) {
      window.localStorage.setItem(STORAGE_KEY + ".documentId", selectedDocument.id);
    } else {
      window.localStorage.removeItem(STORAGE_KEY + ".documentId");
    }
  }, [selectedDocument?.id]);

  useEffect(() => {
    if (!selectedDocument || !isDirty || busy) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void handleSave("auto");
    }, 1200);
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorContent, isDirty, selectedDocument?.id]);

  async function handleCreateProject(event: React.FormEvent) {
    event.preventDefault();
    const name = newProjectName.trim();
    if (!name || busy) return;
    setBusy(true); setError(null);
    try {
      const project = await createProject(name);
      setNewProjectName("");
      await refreshProjects(project.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create project");
    } finally { setBusy(false); }
  }

  async function handleCreateDocument(event: React.FormEvent) {
    event.preventDefault();
    const title = newDocumentTitle.trim();
    if (!title || !selectedProjectId || busy) return;
    setBusy(true); setError(null);
    try {
      const doc = await createDocument(selectedProjectId, title, "");
      setNewDocumentTitle("");
      await refreshDocuments(selectedProjectId, doc.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create document");
    } finally { setBusy(false); }
  }

  async function handleSave(mode: "manual" | "auto" = "manual") {
    if (!selectedDocument || busy || !isDirty) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setBusy(true); setError(null); setSaveMessage(mode === "auto" ? "Autosaving..." : "Saving...");
    try {
      const updated = await updateDocumentContent(selectedDocument.id, editorContent);
      setSelectedDocument(updated);
      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setIsDirty(false);
      setSaveMessage(mode === "auto" ? "Autosaved locally." : "Saved locally.");
      void refreshVersions(updated.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save document");
      setSaveMessage(null);
    } finally { setBusy(false); }
  }

  async function handleImport() {
    if (!selectedProjectId || busy) return;
    setError(null); setSaveMessage(null);
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
      });
      if (!selected || Array.isArray(selected)) return;
      setBusy(true);
      const doc = await importMarkdown(selectedProjectId, selected);
      await refreshDocuments(selectedProjectId, doc.id);
      setSaveMessage("Markdown imported as a new local document.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to import markdown");
    } finally { setBusy(false); }
  }

  function sanitizeFilename(name: string): string {
    const cleaned = name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim();
    return cleaned || "document";
  }

  async function handleExport() {
    if (!selectedDocument || busy) return;
    setError(null); setSaveMessage(null);
    try {
      const target = await save({
        defaultPath: `${sanitizeFilename(selectedDocument.title)}.md`,
        filters: [{ name: "Markdown", extensions: ["md"] }],
      });
      if (!target) return;
      setBusy(true);
      await exportMarkdown(selectedDocument.id, target);
      setSaveMessage("Exported to a new Markdown file.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to export markdown");
    } finally { setBusy(false); }
  }

  async function handleDelete() {
    if (!selectedDocument || busy) return;
    const ok = window.confirm(`Delete "${selectedDocument.title}" from this workspace? The original source file is not deleted.`);
    if (!ok) return;
    setBusy(true); setError(null); setSaveMessage(null);
    try {
      await deleteDocument(selectedDocument.id);
      await refreshDocuments(selectedProjectId);
      setSaveMessage("Document removed from workspace.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete document");
    } finally { setBusy(false); }
  }

  async function handleRename() {
    if (!selectedDocument || busy) return;
    const nextTitle = window.prompt("Rename document", selectedDocument.title);
    if (nextTitle == null) return;
    const trimmed = nextTitle.trim();
    if (!trimmed || trimmed === selectedDocument.title) return;
    setBusy(true); setError(null); setSaveMessage(null);
    try {
      const updated = await renameDocument(selectedDocument.id, trimmed);
      setSelectedDocument(updated);
      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setSaveMessage("Document renamed.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to rename document");
    } finally { setBusy(false); }
  }

  async function flushPendingSave(): Promise<boolean> {
    if (!selectedDocument || !isDirty) return true;
    if (busy) {
      setError("Please wait for the current action to finish before switching.");
      return false;
    }
    try {
      const updated = await updateDocumentContent(selectedDocument.id, editorContent);
      setSelectedDocument(updated);
      setEditorContent(updated.content_markdown);
      setIsDirty(false);
      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setSaveMessage("Saved locally before switching.");
      void refreshVersions(updated.id);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save before switching");
      return false;
    }
  }

  async function handleSelectDocument(doc: Document) {
    if (doc.id === selectedDocument?.id) return;
    if (isDirty) {
      const ok = await flushPendingSave();
      if (!ok) return;
    }
    setSelectedDocument(doc);
    setEditorContent(doc.content_markdown);
    setIsDirty(false);
    setSaveMessage(null);
    window.localStorage.setItem(STORAGE_KEY + ".documentId", doc.id);
    await refreshVersions(doc.id);
  }

  async function handleSelectProject(projectId: string) {
    if (projectId === selectedProjectId) return;
    if (isDirty) {
      const ok = await flushPendingSave();
      if (!ok) return;
    }
    setDocFilter("");
    setSelectedProjectId(projectId);
  }

  async function handleRestoreVersion(versionId: string) {
    if (!selectedDocument || busy) return;
    const ok = window.confirm("Restore this version as the current document content? A new snapshot will be saved if content changes.");
    if (!ok) return;
    const beforeContent = selectedDocument.content_markdown;
    setBusy(true); setError(null); setSaveMessage(null);
    try {
      const restored = await restoreDocumentVersion(selectedDocument.id, versionId);
      setSelectedDocument(restored);
      setEditorContent(restored.content_markdown);
      setIsDirty(false);
      setDocuments((prev) => prev.map((d) => (d.id === restored.id ? restored : d)));
      await refreshVersions(restored.id);
      setSaveMessage(
        restored.content_markdown === beforeContent
          ? "Selected version matches current content. No changes made."
          : "Version restored locally."
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to restore version");
    } finally { setBusy(false); }
  }

  return (
    <div className="app-shell">
      <header className="toolbar">
        <div className="toolbar__title">
          <span className="toolbar__name">Offline-First Document Studio</span>
          <span className="toolbar__meta">Local workspace bootstrap (M1)</span>
        </div>
        <div className="toolbar__actions">
          <span className="status-pill" aria-live="polite">{healthLabel}</span>
        </div>
      </header>

      <main className="workspace" style={{ "--left-width": `${leftWidth}px`, "--right-width": `${rightWidth}px` } as React.CSSProperties}>
        <section className="panel" aria-label="Source and document tree panel">
          <div className="panel__header">Projects / Documents</div>
          <div className="panel__body">
            <form onSubmit={handleCreateProject} className="stack-form">
              <label className="field-label" htmlFor="project-name">New project</label>
              <div className="inline-form">
                <input id="project-name" className="text-input" value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} placeholder="Project name" />
                <button type="submit" disabled={busy || !newProjectName.trim()}>Create</button>
              </div>
            </form>

            <div className="list-block">
              {projects.length === 0 ? (
                <p className="panel__placeholder">No projects yet. Create one to start local work.</p>
              ) : (
                <ul className="item-list" aria-label="Projects">
                  {projects.map((project) => (
                    <li key={project.id}>
                      <button type="button" className={project.id === selectedProjectId ? "list-item list-item--active" : "list-item"} onClick={() => void handleSelectProject(project.id)}>
                        {project.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="section-divider" />

            <form onSubmit={handleCreateDocument} className="stack-form">
              <label className="field-label" htmlFor="document-title">New document</label>
              <div className="inline-form">
                <input id="document-title" className="text-input" value={newDocumentTitle} onChange={(e) => setNewDocumentTitle(e.target.value)} placeholder="Document title" disabled={!selectedProjectId} />
                <button type="submit" disabled={busy || !selectedProjectId || !newDocumentTitle.trim()}>Create</button>
              </div>
            </form>

            <div className="list-block">
              {!selectedProjectId ? (
                <p className="panel__placeholder">Select a project to see documents.</p>
              ) : documents.length === 0 ? (
                <p className="panel__placeholder">No documents in this project yet.</p>
              ) : (
                <>
                  <input
                    className="text-input"
                    value={docFilter}
                    onChange={(e) => setDocFilter(e.target.value)}
                    placeholder="Filter documents"
                    aria-label="Filter documents"
                  />
                  <ul className="item-list" aria-label="Documents">
                    {documents
                      .filter((doc) => doc.title.toLowerCase().includes(docFilter.toLowerCase().trim()))
                      .map((doc) => (
                        <li key={doc.id}>
                          <button type="button" className={doc.id === selectedDocument?.id ? "list-item list-item--active" : "list-item"} onClick={() => void handleSelectDocument(doc)}>
                            {doc.title}
                          </button>
                        </li>
                      ))}
                  </ul>
                </>
              )}
            </div>
            {error ? <p className="error-text" role="alert">{error}</p> : null}
          </div>
        </section>

        <div className="splitter" role="separator" aria-orientation="vertical" aria-label="Resize source panel" tabIndex={0} data-active={dragging === "left"} onPointerDown={startDragging("left")} />

        <section className="panel editor-canvas" aria-label="Editor canvas panel">
          <div className="panel__header">Editor</div>
          <div className="panel__body">
            {selectedDocument ? (
              <>
                <div className="editor-toolbar">
                  <p className="panel__meta">
                    Document: {selectedDocument.title}{isDirty ? " (unsaved)" : ""}
                    {selectedDocument.source_path ? ` · Source: ${selectedDocument.source_path}` : " · Source: local draft"}
                    {` · Updated: ${selectedDocument.updated_at}`}
                    {versionCount !== null ? ` · Versions: ${versionCount}` : ""}
                  </p>
                  <div className="editor-toolbar__actions">
                    <button type="button" onClick={() => void handleImport()} disabled={busy || !selectedProjectId}>Import .md</button>
                    <button type="button" onClick={() => void handleExport()} disabled={busy || !selectedDocument}>Export .md</button>
                    <button type="button" onClick={() => void handleSave("manual")} disabled={busy || !isDirty}>Save</button>
                    <button type="button" onClick={() => void handleRename()} disabled={busy || !selectedDocument}>Rename</button>
                    <button type="button" onClick={() => void handleDelete()} disabled={busy || !selectedDocument}>Delete</button>
                  </div>
                </div>
                <Suspense fallback={<div className="panel__placeholder">Loading editor…</div>}>
                  <MarkdownEditor
                    value={editorContent}
                    onChange={(next) => {
                      setEditorContent(next);
                      setIsDirty(true);
                      setSaveMessage(null);
                    }}
                    placeholder="Write markdown here..."
                    disabled={busy}
                  />
                </Suspense>
                <p className="panel__placeholder">
                  {saveMessage ?? "Edits autosave locally after a short pause. Content is stored in local SQLite."}
                  {` | ${editorContent.length} chars | ${(editorContent.trim() ? editorContent.trim().split(/\s+/).length : 0)} words`}
                </p>
              </>
            ) : (
              <p className="panel__placeholder">Select or create a document. Markdown editing/import/export will continue in the next slice.</p>
            )}
          </div>
        </section>

        <div className="splitter" role="separator" aria-orientation="vertical" aria-label="Resize tools panel" tabIndex={0} data-active={dragging === "right"} onPointerDown={startDragging("right")} />

        <section className="panel" aria-label="AI and tools panel">
          <div className="panel__header">AI / Tools</div>
          <div className="panel__body">
            <p className="panel__placeholder">AI is optional and disabled by default. Provider configuration and job workflows will be added after core local document foundations.</p>
            <div className="section-divider" />
            <p className="field-label">Document versions</p>
            {!selectedDocument ? (
              <p className="panel__placeholder">Select a document to see version snapshots.</p>
            ) : versions.length === 0 ? (
              <p className="panel__placeholder">No versions yet. Saving content creates snapshots.</p>
            ) : (
              <ul className="item-list" aria-label="Document versions">
                {versions.map((v) => (
                  <li key={v.id} className="list-item version-item">
                    <div>
                      <span>v{v.version_no}</span>
                      <span className="panel__meta"> · {v.created_at}</span>
                    </div>
                    <button type="button" onClick={() => void handleRestoreVersion(v.id)} disabled={busy}>
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <footer className="statusbar">
        <span>Offline mode · No AI provider configured</span>
        <span className="statusbar__right">Local SQLite workspace</span>
      </footer>
    </div>
  );
}
