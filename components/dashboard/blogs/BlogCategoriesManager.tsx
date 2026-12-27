"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LuFolderTree,
  LuPencil,
  LuPlus,
  LuTrash2,
} from "react-icons/lu";
import {
  getAllBlogCategories,
  type BlogCategory,
} from "@/api/blogCategories";
import { useUser } from "@/context/UserProvider";
import BlogCategoryFormModal from "./BlogCategoryFormModal";
import BlogCategoryDeleteModal from "./BlogCategoryDeleteModal";

const BlogCategoriesManager = () => {
  const { user } = useUser();
  const isAdmin = user.role === "admin";

  const formModalRef = useRef<HTMLDialogElement>(null);
  const deleteModalRef = useRef<HTMLDialogElement>(null);

  const [editingCategory, setEditingCategory] = useState<BlogCategory | null>(
    null,
  );
  const [deletingCategory, setDeletingCategory] = useState<BlogCategory | null>(
    null,
  );

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["blog-categories"],
    queryFn: () => getAllBlogCategories(),
  });

  const openCreateModal = () => {
    setEditingCategory(null);
    formModalRef.current?.showModal();
  };

  const openEditModal = (cat: BlogCategory) => {
    setEditingCategory(cat);
    formModalRef.current?.showModal();
  };

  const openDeleteModal = (cat: BlogCategory) => {
    setDeletingCategory(cat);
    deleteModalRef.current?.showModal();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm opacity-70">
          {categories.length} categor{categories.length === 1 ? "y" : "ies"}
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="btn btn-sm bg-brand-primary text-white hover:bg-brand-primary/90 border-0"
        >
          <LuPlus className="size-4" />
          New Category
        </button>
      </div>

      <div className="card bg-base-100 border border-base-300 shadow-xs">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Posts</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="text-center py-10">
                    <span className="loading loading-spinner loading-md" />
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 opacity-70">
                    <div className="flex flex-col items-center gap-2">
                      <LuFolderTree className="size-8 opacity-40" />
                      <p>No blog categories yet. Create your first one.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat._id} className="hover">
                    <td>
                      <div className="font-semibold">{cat.name}</div>
                      {cat.description && (
                        <div className="text-xs opacity-65 line-clamp-1 max-w-md">
                          {cat.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <code className="text-xs bg-base-200 px-2 py-0.5 rounded">
                        {cat.slug}
                      </code>
                    </td>
                    <td>
                      <span className="badge badge-ghost badge-sm">
                        {cat.blogCount ?? 0}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge badge-sm ${
                          cat.isActive ? "badge-success" : "badge-ghost"
                        }`}
                      >
                        {cat.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          className="btn btn-ghost btn-xs"
                          title="Edit"
                        >
                          <LuPencil className="size-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => openDeleteModal(cat)}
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

      <BlogCategoryFormModal
        ref={formModalRef}
        category={editingCategory}
        onSaved={() => setEditingCategory(null)}
        onClose={() => setEditingCategory(null)}
      />

      <BlogCategoryDeleteModal
        ref={deleteModalRef}
        category={deletingCategory}
        onDeleted={() => setDeletingCategory(null)}
        onCancel={() => setDeletingCategory(null)}
      />
    </div>
  );
};

export default BlogCategoriesManager;
