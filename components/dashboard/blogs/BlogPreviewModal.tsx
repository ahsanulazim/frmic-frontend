"use client";

import moment from "moment";
import { LuClock, LuUser } from "react-icons/lu";
import type { DashboardBlog } from "@/api/blogs";

export interface BlogPreviewData {
  title: string;
  excerpt?: string;
  content: string;
  coverImageUrl?: string;
  status?: "draft" | "published";
  categoryName?: string;
  authorName?: string;
  readingTime?: number;
  date?: string | null;
  tags?: string[];
}

interface BlogPreviewModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  blog: BlogPreviewData | null;
  onClose?: () => void;
}

export const toBlogPreviewData = (blog: DashboardBlog): BlogPreviewData => ({
  title: blog.title,
  excerpt: blog.excerpt,
  content: blog.content,
  coverImageUrl: blog.coverImage?.url,
  status: blog.status,
  categoryName: blog.category?.name,
  authorName: blog.author?.name,
  readingTime: blog.readingTime,
  date: blog.publishedAt || blog.createdAt,
  tags: blog.tags,
});

const BlogPreviewModal = ({ ref, blog, onClose }: BlogPreviewModalProps) => {
  const handleClose = () => {
    ref.current?.close();
    onClose?.();
  };

  return (
    <dialog ref={ref} className="modal" onCancel={() => onClose?.()}>
      <div className="modal-box max-w-3xl max-h-[85vh] overflow-y-auto">
        {blog && (
          <>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                {blog.status && (
                  <span
                    className={`badge badge-sm ${
                      blog.status === "published"
                        ? "badge-success"
                        : "badge-warning"
                    }`}
                  >
                    {blog.status}
                  </span>
                )}
                {blog.categoryName && (
                  <span className="badge badge-outline badge-sm">
                    {blog.categoryName}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="btn btn-ghost btn-xs"
              >
                ✕
              </button>
            </div>

            {blog.coverImageUrl && (
              <img
                src={blog.coverImageUrl}
                alt={blog.title || "Cover"}
                className="w-full h-64 object-cover rounded-box mb-4 border border-base-300"
              />
            )}

            <h2 className="text-2xl font-bold mb-2">
              {blog.title || "Untitled Blog"}
            </h2>

            {(blog.authorName || blog.readingTime || blog.date) && (
              <div className="flex flex-wrap items-center gap-4 text-xs opacity-70 mb-4">
                {blog.authorName && (
                  <span className="inline-flex items-center gap-1">
                    <LuUser className="size-3.5" />
                    {blog.authorName}
                  </span>
                )}
                {blog.readingTime && (
                  <span className="inline-flex items-center gap-1">
                    <LuClock className="size-3.5" />
                    {blog.readingTime} min read
                  </span>
                )}
                {blog.date && (
                  <span>{moment(blog.date).format("MMM D, YYYY")}</span>
                )}
              </div>
            )}

            {blog.excerpt && (
              <p className="text-sm italic opacity-80 bg-base-200 p-3 rounded-box mb-4">
                {blog.excerpt}
              </p>
            )}

            <div
              className="prose prose-sm max-w-none [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-5 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_p]:my-2.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-secondary [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:text-brand-primary [&_a]:underline [&_img]:rounded-box [&_img]:my-3"
              dangerouslySetInnerHTML={{ __html: blog.content || "" }}
            />

            {blog.tags && blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-6 pt-4 border-t border-base-300">
                {blog.tags.map((tag) => (
                  <span key={tag} className="badge badge-ghost badge-sm">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit" onClick={() => onClose?.()}>
          close
        </button>
      </form>
    </dialog>
  );
};

export default BlogPreviewModal;
