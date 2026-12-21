"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuCornerDownRight,
  LuImage,
  LuPencil,
  LuPlus,
  LuSearch,
  LuTrash2,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  deleteCategory,
  updateCategory,
  type ProductCategory,
} from "@/api/categories";

interface CategoriesListProps {
  categories: ProductCategory[];
  isLoading: boolean;
  onEdit: (category: ProductCategory) => void;
  onAddSubcategory: (parentCategory: ProductCategory) => void;
  onDeleted?: (deletedId: string) => void;
}

const CategoriesList = ({
  categories,
  isLoading,
  onEdit,
  onAddSubcategory,
  onDeleted,
}: CategoriesListProps) => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: (_data, deletedId) => {
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      onDeleted?.(deletedId);
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to delete category",
      );
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (cat: ProductCategory) =>
      updateCategory(cat._id, { isActive: !cat.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update status",
      );
    },
  });

  // Organize categories into parent -> children tree for display
  const { topLevel, childrenByParent } = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const matchesFilter = (cat: ProductCategory) => {
      if (statusFilter === "active" && !cat.isActive) return false;
      if (statusFilter === "inactive" && cat.isActive) return false;
      if (!query) return true;
      return (
        cat.name.toLowerCase().includes(query) ||
        cat.slug.toLowerCase().includes(query)
      );
    };

    const childMap = new Map<string, ProductCategory[]>();
    const roots: ProductCategory[] = [];

    for (const cat of categories) {
      if (cat.parent) {
        const list = childMap.get(cat.parent) || [];
        list.push(cat);
        childMap.set(cat.parent, list);
      } else {
        roots.push(cat);
      }
    }

    const filteredRoots = roots.filter((root) => {
      if (matchesFilter(root)) return true;
      const kids = childMap.get(root._id) || [];
      return kids.some(matchesFilter);
    });

    const filteredChildMap = new Map<string, ProductCategory[]>();
    for (const root of filteredRoots) {
      const kids = (childMap.get(root._id) || []).filter((kid) =>
        query || statusFilter !== "all" ? matchesFilter(kid) : true,
      );
      filteredChildMap.set(root._id, kids);
    }

    return { topLevel: filteredRoots, childrenByParent: filteredChildMap };
  }, [categories, searchTerm, statusFilter]);

  const renderCategoryRow = (cat: ProductCategory, isChild = false) => (
    <div
      key={cat._id}
      className={`flex items-center justify-between gap-3 p-3 rounded-xl border border-base-300 bg-base-100 hover:border-base-content/20 transition-colors ${
        isChild ? "ml-7 bg-base-200/35" : ""
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {isChild && (
          <LuCornerDownRight className="w-4 h-4 text-base-content/40 shrink-0" />
        )}

        {cat.image?.url ? (
          <img
            src={cat.image.url}
            alt={cat.name}
            className="w-10 h-10 rounded-lg object-cover border border-base-300 shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-base-200 border border-base-300 flex items-center justify-center text-base-content/40 shrink-0">
            <LuImage className="w-4 h-4" />
          </div>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm truncate">{cat.name}</span>
            <span className="badge badge-xs badge-ghost font-mono">
              /{cat.slug}
            </span>
            {!cat.isActive && (
              <span className="badge badge-xs badge-warning">Inactive</span>
            )}
          </div>
          <div className="text-xs text-base-content/60 flex items-center gap-3 mt-0.5">
            <span>{cat.productCount ?? 0} products</span>
            <span>Order: {cat.sortOrder ?? 0}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {!isChild && (
          <button
            type="button"
            onClick={() => onAddSubcategory(cat)}
            className="btn btn-xs btn-ghost text-brand-primary"
            title="Add subcategory"
          >
            <LuPlus className="w-3.5 h-3.5" /> Sub
          </button>
        )}

        <input
          type="checkbox"
          className="toggle toggle-xs toggle-success"
          checked={cat.isActive}
          onChange={() => toggleActiveMutation.mutate(cat)}
          title={cat.isActive ? "Active" : "Inactive"}
        />

        <button
          type="button"
          onClick={() => onEdit(cat)}
          className="btn btn-xs btn-ghost"
          title="Edit category"
        >
          <LuPencil className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            if (confirm(`Delete category "${cat.name}"?`)) {
              deleteMutation.mutate(cat._id);
            }
          }}
          className="btn btn-xs btn-ghost text-error"
          title="Delete category"
          disabled={deleteMutation.isPending}
        >
          <LuTrash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="lg:col-span-8 card bg-base-100 border border-base-300">
      <div className="card-body p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-base">
              All Categories ({categories.length})
            </h2>
            <p className="text-xs opacity-60">
              Manage top-level categories and nested subcategories.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="input input-sm input-bordered flex items-center gap-2 w-48">
              <LuSearch className="w-3.5 h-3.5 opacity-50" />
              <input
                type="text"
                placeholder="Search..."
                className="grow"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </label>

            <select
              className="select select-sm select-bordered"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "all" | "active" | "inactive",
                )
              }
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-sm opacity-60">
            Loading categories...
          </div>
        ) : topLevel.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-base-300 rounded-xl">
            <p className="text-sm font-medium opacity-70">
              No categories found
            </p>
            <p className="text-xs opacity-50 mt-1">
              Create your first product category using the form on the left.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {topLevel.map((root) => {
              const kids = childrenByParent.get(root._id) || [];
              return (
                <div key={root._id} className="space-y-2">
                  {renderCategoryRow(root, false)}
                  {kids.map((kid) => renderCategoryRow(kid, true))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesList;
