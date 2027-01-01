import { describe, expect, it } from "vitest";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";

function roundTrip(markdown: string): string {
  const editor = new Editor({
    extensions: [StarterKit, Markdown],
    content: markdown,
    contentType: "markdown",
  });
  const out = editor.getMarkdown();
  editor.destroy();
  return out;
}

describe("markdown round-trip (TipTap)", () => {
  it("preserves basic markdown constructs", () => {
    const input = [
      "# Title",
      "",
      "Paragraph with **bold**, *italic*, and code.",
      "",
      "- Item one",
      "- Item two",
      "",
      "1. First",
      "2. Second",
      "",
      "> Quote",
      "",
      "`js",
      "const x = 1;",
      "`",
      "",
      "[Link](https://example.com)",
    ].join("\n");

    const out = roundTrip(input);

    expect(out).toContain("# Title");
    expect(out).toContain("**bold**");
    expect(out).toContain("*italic*");
    expect(out).toContain("code");
    expect(out).toContain("- Item one");
    expect(out).toContain("1. First");
    expect(out).toContain("> Quote");
    expect(out).toContain("`js");
    expect(out).toContain("const x = 1;");
    expect(out).toContain("[Link](https://example.com)");
  });

  it("preserves headings, strike, and horizontal rule", () => {
    const input = ["## Heading 2", "", "### Heading 3", "", "~~deleted~~", "", "---"].join("\n");
    const out = roundTrip(input);
    expect(out).toContain("## Heading 2");
    expect(out).toContain("### Heading 3");
    expect(out).toContain("~~deleted~~");
    expect(out).toMatch(/---|\*\*\*/);
  });

  it("preserves a simple markdown table (basic GFM)", () => {
    const input = [
      "| Name | Value |",
      "| --- | --- |",
      "| A | 1 |",
      "| B | 2 |",
    ].join("\n");
    const out = roundTrip(input);
    expect(out).toContain("| Name | Value |");
    expect(out).toContain("| A | 1 |");
    expect(out).toContain("| B | 2 |");
  });
});
