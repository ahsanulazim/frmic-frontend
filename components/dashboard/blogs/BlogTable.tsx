"use client";

import Link from "next/link";
import moment from "moment";
import {
  LuEye,
  LuFileText,
  LuPencil,
  LuStar,
  LuTrash2,
} from "react-icons/lu";
import type { DashboardBlog } from "@/api/blogs";

interface BlogTableProps {
  blogs: DashboardBlog[];
  isLoading: boolean;
  isAdmin: boolean;
  isTogglingStatus: boolean;
  onToggleStatus: (blog: DashboardBlog) => void;
  onPreview: (blog: DashboardBlog) => void;
  onDelete: (blog: DashboardBlog) => void;
}

const BlogTable = ({
  blogs,
  isLoading,
  isAdmin,
  isTogglingStatus,
  onToggleStatus,
  onPreview,
  onDelete,
}: BlogTableProps) => {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-xs">
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>Article</th>
              <th>Category</th>
              <th>Author</th>
              <th>Status</th>
              <th>Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <span className="loading loading-spinner loading-md" />
                </td>
              </tr>
            ) : blogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 opacity-70">
                  <div className="flex flex-col items-center gap-2">
                    <LuFileText className="size-8 opacity-40" />
                    <p>No blogs found.</p>
                    <Link
                      href="/dashboard/blogs/add-blog"
                      className="btn btn-xs btn-outline mt-1"
                    >
                      Create your first blog
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              blogs.map((blog) => (
                <tr key={blog._id} className="hover">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        <div className="w-14 h-10 rounded bg-base-200 border border-base-300 overflow-hidden">
                          {blog.coverImage?.url ? (
                            <img
                              src={blog.coverImage.url}
                              alt={blog.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center opacity-30">
                              <LuFileText className="size-4" />
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="truncate max-w-xs">
                            {blog.title}
                          </span>
                          {blog.isFeatured && (
                            <LuStar
                              className="size-3.5 text-warning shrink-0 fill-warning"
                              title="Featured"
                            />
                          )}
                        </div>
                        <div className="text-xs opacity-60 flex items-center gap-2">
                          <span>/{blog.slug}</span>
                          <span>•</span>
                          <span>{blog.readingTime || 1} min read</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {blog.category ? (
                      <span className="badge badge-outline badge-sm">
                        {blog.category.name}
                      </span>
                    ) : (
                      <span className="text-xs opacity-50">Uncategorized</span>
                    )}
                  </td>
                  <td>
                    <span className="text-xs font-medium">
                      {blog.author?.name || "Framic Team"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={isTogglingStatus}
                      onClick={() => onToggleStatus(blog)}
                      className={`badge badge-sm cursor-pointer ${
                        blog.status === "published"
                          ? "badge-success"
                          : "badge-warning"
                      }`}
                      title="Click to toggle Published / Draft"
                    >
                      {blog.status === "published" ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="text-xs opacity-70">
                    {moment(blog.publishedAt || blog.createdAt).format(
                      "MMM D, YYYY",
                    )}
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onPreview(blog)}
                        className="btn btn-ghost btn-xs"
                        title="Preview"
                      >
                        <LuEye className="size-3.5" />
                      </button>
                      <Link
                        href={`/dashboard/blogs/${blog._id}/edit`}
                        className="btn btn-ghost btn-xs"
                        title="Edit"
                      >
                        <LuPencil className="size-3.5" />
                      </Link>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onDelete(blog)}
                          className="btn btn-ghost btn-xs text-error"
                          title="Delete"
                        >
                          <LuTrash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BlogTable;
