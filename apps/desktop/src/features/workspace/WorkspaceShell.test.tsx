import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkspaceShell } from "./WorkspaceShell";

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
  it("renders the local workspace shell", async () => {
    render(<WorkspaceShell />);

    expect(screen.getByText("Offline-First Document Studio")).toBeInTheDocument();
    expect(screen.getByLabelText("Source and document tree panel")).toBeInTheDocument();
    expect(screen.getByLabelText("Editor canvas panel")).toBeInTheDocument();
    expect(screen.getByLabelText("AI and tools panel")).toBeInTheDocument();
    expect(await screen.findByText("No projects yet. Create one to start local work.")).toBeInTheDocument();
    expect(await screen.findByText("ok · v0.1.0")).toBeInTheDocument();
  });
});
