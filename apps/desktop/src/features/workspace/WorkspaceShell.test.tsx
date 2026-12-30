import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceShell } from "./WorkspaceShell";
import * as tauri from "../../lib/tauri";

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
  save: vi.fn(),
}));

vi.mock("../../lib/tauri", () => ({
  getHealth: vi.fn().mockResolvedValue({ status: "ok", app_name: "Offline-First Document Studio", version: "0.1.0" }),
  listProjects: vi.fn().mockResolvedValue([]),
  listDocuments: vi.fn().mockResolvedValue([]),
  createProject: vi.fn(),
  createDocument: vi.fn(),
  getDocument: vi.fn(),
  updateDocumentContent: vi.fn(),
  importMarkdown: vi.fn(),
  exportMarkdown: vi.fn(),
  deleteDocument: vi.fn(),
  renameDocument: vi.fn(),
  countDocumentVersions: vi.fn().mockResolvedValue(0),
  listDocumentVersions: vi.fn().mockResolvedValue([]),
  restoreDocumentVersion: vi.fn(),
}));

describe("WorkspaceShell", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(tauri.getHealth).mockResolvedValue({ status: "ok", app_name: "Offline-First Document Studio", version: "0.1.0" } as any);
    vi.mocked(tauri.listProjects).mockResolvedValue([] as any);
    vi.mocked(tauri.listDocuments).mockResolvedValue([] as any);
    vi.mocked(tauri.countDocumentVersions).mockResolvedValue(0 as any);
    vi.mocked(tauri.listDocumentVersions).mockResolvedValue([] as any);
  });
  it("renders the local workspace shell", async () => {
    window.localStorage.clear();
    render(<WorkspaceShell />);

    expect(screen.getByText("Offline-First Document Studio")).toBeInTheDocument();
    expect(screen.getByLabelText("Source and document tree panel")).toBeInTheDocument();
    expect(screen.getByLabelText("Editor canvas panel")).toBeInTheDocument();
    expect(screen.getByLabelText("AI and tools panel")).toBeInTheDocument();
    expect(await screen.findByText("No projects yet. Create one to start local work.")).toBeInTheDocument();
  });

  it("shows recent versions for the selected document", async () => {
    window.localStorage.clear();
    vi.mocked(tauri.listProjects).mockResolvedValue([
      { id: "p1", name: "Project", description: null, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z", archived_at: null },
    ] as any);
    vi.mocked(tauri.listDocuments).mockResolvedValue([
      { id: "d1", project_id: "p1", title: "Doc", source_path: null, source_mime: "text/markdown", content_markdown: "# Hi", created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z", deleted_at: null },
    ] as any);
    vi.mocked(tauri.countDocumentVersions).mockResolvedValue(2);
    vi.mocked(tauri.listDocumentVersions).mockResolvedValue([
      { id: "v2", document_id: "d1", version_no: 2, title: "Doc", created_at: "2026-01-01T00:02:00Z" },
      { id: "v1", document_id: "d1", version_no: 1, title: "Doc", created_at: "2026-01-01T00:01:00Z" },
    ] as any);

    render(<WorkspaceShell />);

    expect(await screen.findByText("v2")).toBeInTheDocument();
    expect(screen.getByText("v1")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Restore" }).length).toBe(2);
  });
});