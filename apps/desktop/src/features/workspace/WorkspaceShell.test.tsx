import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkspaceShell } from "./WorkspaceShell";

vi.mock("../../lib/tauri", () => ({
  getHealth: vi.fn().mockRejectedValue(new Error("no backend in test")),
}));

describe("WorkspaceShell", () => {
  it("renders the three bootstrap workspace regions", async () => {
    render(<WorkspaceShell />);

    expect(screen.getByText("Offline-First Document Studio")).toBeInTheDocument();
    expect(screen.getByLabelText("Source and document tree panel")).toBeInTheDocument();
    expect(screen.getByLabelText("Editor canvas panel")).toBeInTheDocument();
    expect(screen.getByLabelText("AI and tools panel")).toBeInTheDocument();
    expect(
      screen.getByText("No project loaded. Document tree and source management will be implemented in later milestones."),
    ).toBeInTheDocument();
    expect(await screen.findByText("Frontend shell active (backend not connected)")).toBeInTheDocument();
  });
});
