"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import {
  LuBold,
  LuCode,
  LuHeading2,
  LuHeading3,
  LuImagePlus,
  LuItalic,
  LuLink,
  LuList,
  LuListOrdered,
  LuMinus,
  LuQuote,
  LuRedo2,
  LuStrikethrough,
  LuUndo2,
  LuUpload,
} from "react-icons/lu";
import { toast } from "sonner";
import { uploadImageToCloudinary } from "@/api/products";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  uploadFolder?: string;
}

const RichTextEditor = ({
  value,
  onChange,
  placeholder = "Write detailed product description, frame material, paper quality, care instructions...",
  uploadFolder = "framic/products/description",
}: RichTextEditorProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showImageUrlInput, setShowImageUrlInput] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Placeholder.configure({
        placeholder,
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-brand-primary underline",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-box max-w-full h-auto my-3 border border-base-300",
        },
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "min-h-[220px] max-h-[480px] overflow-y-auto p-4 focus:outline-none text-sm leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-secondary [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:opacity-80 [&_blockquote]:my-2 [&_code]:bg-base-200 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_hr]:my-4 [&_hr]:border-base-300",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div className="border border-base-300 rounded-box p-4 min-h-[260px] bg-base-100 animate-pulse" />
    );
  }

  const handleImageFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    setIsUploadingImage(true);
    try {
      const uploaded = await uploadImageToCloudinary(file, {
        folder: uploadFolder,
      });
      editor
        .chain()
        .focus()
        .setImage({ src: uploaded.url, alt: file.name })
        .run();
      toast.success("Image inserted into description");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to upload image. Check Cloudinary config.",
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleInsertImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    editor.chain().focus().setImage({ src: trimmed }).run();
    setImageUrlInput("");
    setShowImageUrlInput(false);
  };

  const handleSetLink = () => {
    const trimmed = linkUrlInput.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      setShowLinkInput(false);
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: trimmed })
      .run();
    setLinkUrlInput("");
    setShowLinkInput(false);
  };

  const btnClass = (active: boolean) =>
    `btn btn-xs btn-square ${
      active ? "btn-brand-primary" : "btn-ghost"
    }`;

  return (
    <div className="border border-base-300 rounded-box bg-base-100 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-base-200/70 border-b border-base-300">
        <button
          type="button"
          className={btnClass(false)}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        >
          <LuUndo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(false)}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        >
          <LuRedo2 className="w-3.5 h-3.5" />
        </button>

        <div className="divider divider-horizontal mx-0.5 w-px h-5 self-center" />

        <button
          type="button"
          className={btnClass(editor.isActive("heading", { level: 2 }))}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          title="Heading 2"
        >
          <LuHeading2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(editor.isActive("heading", { level: 3 }))}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          title="Heading 3"
        >
          <LuHeading3 className="w-3.5 h-3.5" />
        </button>

        <div className="divider divider-horizontal mx-0.5 w-px h-5 self-center" />

        <button
          type="button"
          className={btnClass(editor.isActive("bold"))}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold"
        >
          <LuBold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(editor.isActive("italic"))}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic"
        >
          <LuItalic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(editor.isActive("strike"))}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Strikethrough"
        >
          <LuStrikethrough className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(editor.isActive("code"))}
          onClick={() => editor.chain().focus().toggleCode().run()}
          title="Inline Code"
        >
          <LuCode className="w-3.5 h-3.5" />
        </button>

        <div className="divider divider-horizontal mx-0.5 w-px h-5 self-center" />

        <button
          type="button"
          className={btnClass(editor.isActive("bulletList"))}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet List"
        >
          <LuList className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(editor.isActive("orderedList"))}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Numbered List"
        >
          <LuListOrdered className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(editor.isActive("blockquote"))}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Quote"
        >
          <LuQuote className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={btnClass(false)}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Divider"
        >
          <LuMinus className="w-3.5 h-3.5" />
        </button>

        <div className="divider divider-horizontal mx-0.5 w-px h-5 self-center" />

        <button
          type="button"
          className={btnClass(editor.isActive("link") || showLinkInput)}
          onClick={() => {
            setShowImageUrlInput(false);
            setShowLinkInput((prev) => !prev);
          }}
          title="Insert Link"
        >
          <LuLink className="w-3.5 h-3.5" />
        </button>

        {/* Upload Image to Cloudinary */}
        <button
          type="button"
          className="btn btn-xs btn-ghost gap-1 px-2"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploadingImage}
          title="Upload Image into Description"
        >
          {isUploadingImage ? (
            <span className="loading loading-spinner loading-xs" />
          ) : (
            <LuUpload className="w-3.5 h-3.5" />
          )}
          <span className="text-xs">Upload Image</span>
        </button>

        {/* Insert Image by URL */}
        <button
          type="button"
          className={btnClass(showImageUrlInput)}
          onClick={() => {
            setShowLinkInput(false);
            setShowImageUrlInput((prev) => !prev);
          }}
          title="Insert Image from URL"
        >
          <LuImagePlus className="w-3.5 h-3.5" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageFileSelect}
        />
      </div>

      {/* Inline URL Popover for Image */}
      {showImageUrlInput && (
        <div className="flex items-center gap-2 p-2 bg-base-200/40 border-b border-base-300">
          <input
            type="url"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="Paste image URL (https://...)"
            className="input input-xs input-bordered flex-1"
          />
          <button
            type="button"
            onClick={handleInsertImageUrl}
            className="btn btn-xs btn-brand-primary"
          >
            Insert
          </button>
          <button
            type="button"
            onClick={() => setShowImageUrlInput(false)}
            className="btn btn-xs btn-ghost"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Inline URL Popover for Link */}
      {showLinkInput && (
        <div className="flex items-center gap-2 p-2 bg-base-200/40 border-b border-base-300">
          <input
            type="url"
            value={linkUrlInput}
            onChange={(e) => setLinkUrlInput(e.target.value)}
            placeholder="Paste link URL (https://...)"
            className="input input-xs input-bordered flex-1"
          />
          <button
            type="button"
            onClick={handleSetLink}
            className="btn btn-xs btn-brand-primary"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setShowLinkInput(false)}
            className="btn btn-xs btn-ghost"
          >
            Cancel
          </button>
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;
