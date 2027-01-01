import { useEffect, useRef } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";

type Props = {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export function MarkdownEditor({ value, onChange, placeholder, disabled }: Props) {
  const lastEmitted = useRef<string | null>(null);
  const lastApplied = useRef<string>(value);

  const editor = useEditor({
    extensions: [StarterKit, Markdown],
    content: value,
    contentType: "markdown",
    editable: !disabled,
    editorProps: {
      attributes: {
        class: "markdown-editor__content",
        "data-placeholder": placeholder ?? "",
        "aria-label": "Markdown editor",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const md = ed.getMarkdown();
      // Ignore mount/parse normalization echo when content is equivalent to applied value.
      if (lastEmitted.current === null && md === lastApplied.current) {
        lastEmitted.current = md;
        return;
      }
      lastEmitted.current = md;
      onChange(md);
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  // Sync external value changes (doc switch/restore) without feedback loops.
  useEffect(() => {
    if (!editor) return;
    if (value === lastEmitted.current) return;
    const current = editor.getMarkdown();
    if (value !== current) {
      lastApplied.current = value;
      editor.commands.setContent(value, { emitUpdate: false, contentType: "markdown" });
      lastEmitted.current = value;
    }
  }, [editor, value]);

  useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive("bold") ?? false,
      italic: e?.isActive("italic") ?? false,
      h1: e?.isActive("heading", { level: 1 }) ?? false,
      h2: e?.isActive("heading", { level: 2 }) ?? false,
      paragraph: e?.isActive("paragraph") ?? false,
      bullet: e?.isActive("bulletList") ?? false,
      ordered: e?.isActive("orderedList") ?? false,
      quote: e?.isActive("blockquote") ?? false,
      code: e?.isActive("codeBlock") ?? false,
      link: e?.isActive("link") ?? false,
    }),
  });

  const can = (fn: () => boolean) => !!editor && !disabled && fn();
  const is = (name: string, attrs?: Record<string, unknown>) => !!editor?.isActive(name, attrs);
  const btn = (label: string, active: boolean, disabledBtn: boolean, onClick: () => void) => (
    <button
      type="button"
      className={active ? "toolbar-btn toolbar-btn--active" : "toolbar-btn"}
      disabled={disabledBtn}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );

  const setLink = () => {
    if (!editor) return;
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove)", previous ?? "https://");
    if (url === null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
  };

  return (
    <div className="markdown-editor" data-testid="markdown-editor">
      <div className="markdown-editor__toolbar" aria-label="Formatting toolbar">
        {btn("Bold", is("bold"), !can(() => editor!.can().chain().focus().toggleBold().run()), () => editor?.chain().focus().toggleBold().run())}
        {btn("Italic", is("italic"), !can(() => editor!.can().chain().focus().toggleItalic().run()), () => editor?.chain().focus().toggleItalic().run())}
        {btn("H1", is("heading", { level: 1 }), !can(() => editor!.can().chain().focus().toggleHeading({ level: 1 }).run()), () => editor?.chain().focus().toggleHeading({ level: 1 }).run())}
        {btn("H2", is("heading", { level: 2 }), !can(() => editor!.can().chain().focus().toggleHeading({ level: 2 }).run()), () => editor?.chain().focus().toggleHeading({ level: 2 }).run())}
        {btn("P", is("paragraph"), !can(() => editor!.can().chain().focus().setParagraph().run()), () => editor?.chain().focus().setParagraph().run())}
        {btn("List", is("bulletList"), !can(() => editor!.can().chain().focus().toggleBulletList().run()), () => editor?.chain().focus().toggleBulletList().run())}
        {btn("1.", is("orderedList"), !can(() => editor!.can().chain().focus().toggleOrderedList().run()), () => editor?.chain().focus().toggleOrderedList().run())}
        {btn("Quote", is("blockquote"), !can(() => editor!.can().chain().focus().toggleBlockquote().run()), () => editor?.chain().focus().toggleBlockquote().run())}
        {btn("Code", is("codeBlock"), !can(() => editor!.can().chain().focus().toggleCodeBlock().run()), () => editor?.chain().focus().toggleCodeBlock().run())}
        {btn("Link", is("link"), !editor || !!disabled, setLink)}
        {btn("Undo", false, !can(() => editor!.can().chain().focus().undo().run()), () => editor?.chain().focus().undo().run())}
        {btn("Redo", false, !can(() => editor!.can().chain().focus().redo().run()), () => editor?.chain().focus().redo().run())}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
