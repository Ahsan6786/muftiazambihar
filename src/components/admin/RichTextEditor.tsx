"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import LinkExt from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  Undo,
  Redo,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  defaultDir?: "ltr" | "rtl";
  placeholder?: string;
  label?: string;
}

export function RichTextEditor({
  value,
  onChange,
  defaultDir = "ltr",
  placeholder = "Write formatted content...",
  label,
}: RichTextEditorProps) {
  const [overrideDir, setOverrideDir] = useState<"ltr" | "rtl" | null>(null);
  const dir = overrideDir ?? defaultDir;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      LinkExt.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value || "",
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (value !== current) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  const addLink = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter URL", previousUrl || "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  if (!editor) {
    return (
      <div className="border border-[#D7DBD8] bg-white p-4 text-xs text-[#6C746E]">
        Initializing editor...
      </div>
    );
  }

  const btnClass = (active: boolean) =>
    `p-1.5 border text-xs transition-colors ${
      active
        ? "border-[#133827] bg-[#133827] text-white"
        : "border-transparent text-[#4A524D] hover:bg-[#F2EFE7]"
    }`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-[#4A524D]">
          {label}
        </label>
      )}
      <div className="rounded-xl overflow-hidden border border-[#D7DBD8] bg-white">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-1 border-b border-[#E8E4DA] bg-[#F9F7F2] p-1.5">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={btnClass(editor.isActive("bold"))}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={btnClass(editor.isActive("italic"))}
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={btnClass(editor.isActive("underline"))}
            title="Underline"
          >
            <UnderlineIcon className="w-3.5 h-3.5" />
          </button>
          <span className="h-4 w-px bg-[#D7DBD8] mx-1" />
          <button
            type="button"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            className={btnClass(editor.isActive("heading", { level: 2 }))}
            title="Heading 2"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
            className={btnClass(editor.isActive("heading", { level: 3 }))}
            title="Heading 3"
          >
            <Heading3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={btnClass(editor.isActive("bulletList"))}
            title="Bullet List"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={btnClass(editor.isActive("orderedList"))}
            title="Numbered List"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={btnClass(editor.isActive("blockquote"))}
            title="Quote"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
          <span className="h-4 w-px bg-[#D7DBD8] mx-1" />
          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            className={btnClass(editor.isActive({ textAlign: "left" }))}
            title="Align Left"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            className={btnClass(editor.isActive({ textAlign: "center" }))}
            title="Align Center"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            className={btnClass(editor.isActive({ textAlign: "right" }))}
            title="Align Right"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={addLink}
            className={btnClass(editor.isActive("link"))}
            title="Link"
          >
            <LinkIcon className="w-3.5 h-3.5" />
          </button>
          <span className="h-4 w-px bg-[#D7DBD8] mx-1" />
          <button
            type="button"
            onClick={() => setOverrideDir(dir === "ltr" ? "rtl" : "ltr")}
            className="px-2 py-1 text-[11px] font-mono-code border border-[#D7DBD8] bg-white text-[#133827] hover:bg-[#EBF1EE]"
            title="Toggle Text Direction (LTR / RTL)"
          >
            {dir.toUpperCase()}
          </button>
          <span className="h-4 w-px bg-[#D7DBD8] mx-1" />
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            className={btnClass(false)}
            title="Undo"
          >
            <Undo className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            className={btnClass(false)}
            title="Redo"
          >
            <Redo className="w-3.5 h-3.5" />
          </button>
        </div>

        <div
          dir={dir}
          className={`tiptap-editor-content text-base text-[#1C1F1D] ${
            dir === "rtl" ? "font-urdu-body" : ""
          }`}
        >
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}