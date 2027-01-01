import { useEffect, useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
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

  const can = (fn: () => boolean) => !!editor && !disabled && fn();

  return (
    <div className="markdown-editor" data-testid="markdown-editor">
      <div className="markdown-editor__toolbar" aria-label="Formatting toolbar">
        <button type="button" className="toolbar-btn" disabled={!can(() => editor!.can().chain().focus().toggleBold().run())} onClick={() => editor?.chain().focus().toggleBold().run()}>Bold</button>
        <button type="button" className="toolbar-btn" disabled={!can(() => editor!.can().chain().focus().toggleItalic().run())} onClick={() => editor?.chain().focus().toggleItalic().run()}>Italic</button>
        <button type="button" className="toolbar-btn" disabled={!can(() => editor!.can().chain().focus().toggleHeading({ level: 2 }).run())} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
        <button type="button" className="toolbar-btn" disabled={!can(() => editor!.can().chain().focus().toggleBulletList().run())} onClick={() => editor?.chain().focus().toggleBulletList().run()}>List</button>
        <button type="button" className="toolbar-btn" disabled={!can(() => editor!.can().chain().focus().toggleOrderedList().run())} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>1.</button>
        <button type="button" className="toolbar-btn" disabled={!can(() => editor!.can().chain().focus().toggleBlockquote().run())} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>Quote</button>
        <button type="button" className="toolbar-btn" disabled={!can(() => editor!.can().chain().focus().toggleCodeBlock().run())} onClick={() => editor?.chain().focus().toggleCodeBlock().run()}>Code</button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
