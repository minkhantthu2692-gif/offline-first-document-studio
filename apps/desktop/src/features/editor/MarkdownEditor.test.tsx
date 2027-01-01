import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MarkdownEditor } from "./MarkdownEditor";

describe("MarkdownEditor", () => {
  it("renders initial markdown content", async () => {
    const onChange = vi.fn();
    render(<MarkdownEditor value={"# Hello"} onChange={onChange} />);
    expect(await screen.findByText("Hello")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bold" })).toBeInTheDocument();
  });

  it("does not emit spurious onChange on mount for simple markdown", async () => {
    const onChange = vi.fn();
    render(<MarkdownEditor value={"# Hello\n\nParagraph text."} onChange={onChange} />);
    expect(await screen.findByText("Hello")).toBeInTheDocument();
    // allow any microtask/render flush
    await new Promise((r) => setTimeout(r, 50));
    expect(onChange).not.toHaveBeenCalled();
  });
});
