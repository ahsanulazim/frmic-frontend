"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LuFolderTree, LuPlus, LuSearch } from "react-icons/lu";
import { toast } from "sonner";
import {
  getAdminBlogs,
  updateBlog,
  type DashboardBlog,
} from "@/api/blogs";
import { getAllBlogCategories } from "@/api/blogCategories";
import { useUser } from "@/context/UserProvider";
import Pagination from "@/components/layout/Pagination";
import BlogTable from "./BlogTable";
import BlogPreviewModal, { toBlogPreviewData } from "./BlogPreviewModal";
import BlogDeleteModal from "./BlogDeleteModal";

const BlogsManager = () => {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const isAdmin = user.role === "admin";

  const previewModalRef = useRef<HTMLDialogElement>(null);
  const deleteModalRef = useRef<HTMLDialogElement>(null);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const [categoryId, setCategoryId] = useState("");

  const [previewBlog, setPreviewBlog] = useState<DashboardBlog | null>(null);
  const [deletingBlog, setDeletingBlog] = useState<DashboardBlog | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ["blog-categories"],
    queryFn: () => getAllBlogCategories(),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-blogs", page, search, status, categoryId],
    queryFn: () =>
      getAdminBlogs({
        page,
        limit: 12,
        search: search || undefined,
        status,
        category: categoryId || undefined,
      }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({
      id,
      nextStatus,
    }: {
      id: string;
      nextStatus: "draft" | "published";
    }) => updateBlog(id, { status: nextStatus }),
    onSuccess: (updated) => {
      toast.success(
        updated.status === "published"
          ? "Blog published"
          : "Blog moved to draft",
      );
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to update status");
    },
  });

  const blogs = data?.blogs ?? [];
  const counts = data?.counts ?? { all: 0, published: 0, draft: 0 };
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleOpenPreview = (blog: DashboardBlog) => {
    setPreviewBlog(blog);
    previewModalRef.current?.showModal();
  };

  const handleOpenDelete = (blog: DashboardBlog) => {
    setDeletingBlog(blog);
    deleteModalRef.current?.showModal();
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="tabs tabs-box bg-base-200">
          {(
            [
              { key: "all", label: `All (${counts.all})` },
              { key: "published", label: `Published (${counts.published})` },
              { key: "draft", label: `Drafts (${counts.draft})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatus(tab.key);
                setPage(1);
              }}
              className={`tab tab-sm ${
                status === tab.key ? "tab-active font-semibold" : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/blogs/categories"
            className="btn btn-sm btn-outline"
          >
            <LuFolderTree className="size-4" />
            Categories
          </Link>
          <Link
            href="/dashboard/blogs/add-blog"
            className="btn btn-sm bg-brand-primary text-white hover:bg-brand-primary/90 border-0"
          >
            <LuPlus className="size-4" />
            Write Blog
          </Link>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={handleSearchSubmit}
          className="join flex-1 min-w-[240px] max-w-md"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title, slug, or tag..."
            className="input input-bordered input-sm join-item w-full"
          />
          <button type="submit" className="btn btn-sm join-item">
            <LuSearch className="size-4" />
          </button>
        </form>

        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Blogs Table */}
      <BlogTable
        blogs={blogs}
        isLoading={isLoading}
        isAdmin={isAdmin}
        isTogglingStatus={toggleStatusMutation.isPending}
        onToggleStatus={(blog) =>
          toggleStatusMutation.mutate({
            id: blog._id,
            nextStatus: blog.status === "published" ? "draft" : "published",
          })
        }
        onPreview={handleOpenPreview}
        onDelete={handleOpenDelete}
      />

      {/* Reusable Pagination */}
      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
        className="justify-center"
      />

      {/* Ref-controlled Modals */}
      <BlogPreviewModal
        ref={previewModalRef}
        blog={previewBlog ? toBlogPreviewData(previewBlog) : null}
        onClose={() => setPreviewBlog(null)}
      />

      <BlogDeleteModal
        ref={deleteModalRef}
        blog={deletingBlog}
        onDeleted={() => setDeletingBlog(null)}
        onCancel={() => setDeletingBlog(null)}
      />
    </div>
  );
};

export default BlogsManager;
