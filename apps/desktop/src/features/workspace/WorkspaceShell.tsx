import { useCallback, useEffect, useRef, useState } from "react";
import {
  createDocument,
  createProject,
  getHealth,
  listDocuments,
  listProjects,
  type Document,
  type Project,
} from "../../lib/tauri";

type DragTarget = "left" | "right" | null;

const MIN_PANEL = 180;
const MAX_PANEL = 520;
const DEFAULT_LEFT = 260;
const DEFAULT_RIGHT = 320;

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
  const [newProjectName, setNewProjectName] = useState("");
  const [newDocumentTitle, setNewDocumentTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const dragRef = useRef<{ target: DragTarget; startX: number; startWidth: number } | null>(null);

  const refreshProjects = useCallback(async (preferredProjectId?: string | null) => {
    const nextProjects = await listProjects();
    setProjects(nextProjects);
    const nextSelected =
      preferredProjectId && nextProjects.some((p) => p.id === preferredProjectId)
        ? preferredProjectId
        : nextProjects[0]?.id ?? null;
    setSelectedProjectId(nextSelected);
    return nextSelected;
  }, []);

  const refreshDocuments = useCallback(async (projectId: string | null) => {
    if (!projectId) {
      setDocuments([]);
      setSelectedDocument(null);
      return;
    }
    const docs = await listDocuments(projectId);
    setDocuments(docs);
    setSelectedDocument((current) => {
      if (!current) return docs[0] ?? null;
      return docs.find((d) => d.id === current.id) ?? docs[0] ?? null;
    });
  }, []);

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
  }, [refreshDocuments, refreshProjects]);

  useEffect(() => {
    void refreshDocuments(selectedProjectId).catch((e: unknown) => {
      setError(e instanceof Error ? e.message : "Failed to load documents");
    });
  }, [refreshDocuments, selectedProjectId]);

  const onPointerMove = useCallback((event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = event.clientX - drag.startX;
    if (drag.target === "left") {
      setLeftWidth(clampWidth(drag.startWidth + delta));
    } else if (drag.target === "right") {
      setRightWidth(clampWidth(drag.startWidth - delta));
    }
  }, []);

  const stopDragging = useCallback(() => {
    dragRef.current = null;
    setDragging(null);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
  }, [onPointerMove]);

  const startDragging = (target: Exclude<DragTarget, null>) => (event: React.PointerEvent) => {
    event.preventDefault();
    dragRef.current = {
      target,
      startX: event.clientX,
      startWidth: target === "left" ? leftWidth : rightWidth,
    };
    setDragging(target);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
  };

  useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDragging);
    };
  }, [onPointerMove, stopDragging]);

  async function handleCreateProject(event: React.FormEvent) {
    event.preventDefault();
    const name = newProjectName.trim();
    if (!name || busy) return;
    setBusy(true);
    setError(null);
    try {
      const project = await createProject(name);
      setNewProjectName("");
      await refreshProjects(project.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create project");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateDocument(event: React.FormEvent) {
    event.preventDefault();
    const title = newDocumentTitle.trim();
    if (!title || !selectedProjectId || busy) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await createDocument(selectedProjectId, title, "");
      setNewDocumentTitle("");
      await refreshDocuments(selectedProjectId);
      setSelectedDocument(doc);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create document");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="toolbar">
        <div className="toolbar__title">
          <span className="toolbar__name">Offline-First Document Studio</span>
          <span className="toolbar__meta">Local workspace bootstrap (M0/M1)</span>
        </div>
        <div className="toolbar__actions">
          <span className="status-pill" aria-live="polite">
            {healthLabel}
          </span>
        </div>
      </header>

      <main
        className="workspace"
        style={
          {
            "--left-width": `${leftWidth}px`,
            "--right-width": `${rightWidth}px`,
          } as React.CSSProperties
        }
      >
        <section className="panel" aria-label="Source and document tree panel">
          <div className="panel__header">Projects / Documents</div>
          <div className="panel__body">
            <form onSubmit={handleCreateProject} className="stack-form">
              <label className="field-label" htmlFor="project-name">New project</label>
              <div className="inline-form">
                <input
                  id="project-name"
                  className="text-input"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Project name"
                />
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
                      <button
                        type="button"
                        className={project.id === selectedProjectId ? "list-item list-item--active" : "list-item"}
                        onClick={() => setSelectedProjectId(project.id)}
                      >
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
                <input
                  id="document-title"
                  className="text-input"
                  value={newDocumentTitle}
                  onChange={(e) => setNewDocumentTitle(e.target.value)}
                  placeholder="Document title"
                  disabled={!selectedProjectId}
                />
                <button type="submit" disabled={busy || !selectedProjectId || !newDocumentTitle.trim()}>Create</button>
              </div>
            </form>

            <div className="list-block">
              {!selectedProjectId ? (
                <p className="panel__placeholder">Select a project to see documents.</p>
              ) : documents.length === 0 ? (
                <p className="panel__placeholder">No documents in this project yet.</p>
              ) : (
                <ul className="item-list" aria-label="Documents">
                  {documents.map((doc) => (
                    <li key={doc.id}>
                      <button
                        type="button"
                        className={doc.id === selectedDocument?.id ? "list-item list-item--active" : "list-item"}
                        onClick={() => setSelectedDocument(doc)}
                      >
                        {doc.title}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {error ? <p className="error-text" role="alert">{error}</p> : null}
          </div>
        </section>

        <div
          className="splitter"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize source panel"
          tabIndex={0}
          data-active={dragging === "left"}
          onPointerDown={startDragging("left")}
        />

        <section className="panel editor-canvas" aria-label="Editor canvas panel">
          <div className="panel__header">Editor</div>
          <div className="panel__body">
            {selectedDocument ? (
              <>
                <p className="panel__meta">Document: {selectedDocument.title}</p>
                <pre className="document-preview">{selectedDocument.content_markdown || "(Empty markdown document)"}</pre>
                <p className="panel__placeholder">
                  Read-only preview in this slice. Import/edit/autosave comes next.
                </p>
              </>
            ) : (
              <p className="panel__placeholder">
                Select or create a document. Markdown editing/import/save will be the next vertical slice.
              </p>
            )}
          </div>
        </section>

        <div
          className="splitter"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize tools panel"
          tabIndex={0}
          data-active={dragging === "right"}
          onPointerDown={startDragging("right")}
        />

        <section className="panel" aria-label="AI and tools panel">
          <div className="panel__header">AI / Tools</div>
          <div className="panel__body">
            <p className="panel__placeholder">
              AI is optional and disabled by default. Provider configuration and job workflows will
              be added after core local document foundations.
            </p>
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
