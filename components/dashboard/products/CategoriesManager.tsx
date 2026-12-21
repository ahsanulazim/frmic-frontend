"use client";

import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LuCornerDownRight,
  LuFolderTree,
  LuImage,
  LuPencil,
  LuPlus,
  LuSearch,
  LuTrash2,
  LuUpload,
  LuX,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  updateCategory,
  type ProductCategory,
} from "@/api/categories";
import { uploadImageToCloudinary } from "@/api/products";

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const CategoriesManager = () => {
  const queryClient = useQueryClient();
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [parent, setParent] = useState<string>("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePublicId, setImagePublicId] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [isActive, setIsActive] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all",
  );

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => getAllCategories({ includeCounts: true }),
  });

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setParent("");
    setDescription("");
    setImageUrl("");
    setImagePublicId("");
    setSortOrder(0);
    setIsActive(true);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugEdited) {
      setSlug(toSlug(value));
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      setUploadingImage(true);
      const uploaded = await uploadImageToCloudinary(file);
      setImageUrl(uploaded.url);
      setImagePublicId(uploaded.publicId);
      toast.success("Category image uploaded");
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to upload image",
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const trimmedName = name.trim();
      if (!trimmedName) {
        throw new Error("Category name is required");
      }
      const payload = {
        name: trimmedName,
        slug: slug.trim() || toSlug(trimmedName),
        parent: parent || null,
        description: description.trim(),
        image: { url: imageUrl, publicId: imagePublicId },
        isActive,
        sortOrder: Number.isNaN(Number(sortOrder)) ? 0 : Number(sortOrder),
      };

      if (editingId) {
        return updateCategory(editingId, payload);
      }
      return createCategory(payload);
    },
    onSuccess: () => {
      toast.success(
        editingId
          ? "Category updated successfully"
          : "Category created successfully",
      );
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      resetForm();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save category",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: () => {
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      if (editingId) resetForm();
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

  const startEdit = (cat: ProductCategory) => {
    setEditingId(cat._id);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugEdited(true);
    setParent(cat.parent || "");
    setDescription(cat.description || "");
    setImageUrl(cat.image?.url || "");
    setImagePublicId(cat.image?.publicId || "");
    setSortOrder(cat.sortOrder ?? 0);
    setIsActive(cat.isActive ?? true);
  };

  const startAddSubcategory = (parentCat: ProductCategory) => {
    resetForm();
    setParent(parentCat._id);
  };

  // Top-level categories for Parent dropdown (exclude self when editing)
  const parentOptions = useMemo(
    () =>
      categories.filter(
        (cat) => !cat.parent && (!editingId || cat._id !== editingId),
      ),
    [categories, editingId],
  );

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
            onClick={() => startAddSubcategory(cat)}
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
          onClick={() => startEdit(cat)}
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Add / Edit Form */}
      <div className="lg:col-span-4 card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              <LuFolderTree className="w-4 h-4 text-brand-primary" />
              {editingId ? "Edit Category" : "Add New Category"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="btn btn-xs btn-ghost"
              >
                <LuX className="w-3.5 h-3.5" /> Cancel
              </button>
            )}
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">Name *</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Gaming Posters"
              className="input input-sm input-bordered w-full"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">Slug</span>
            </label>
            <input
              type="text"
              placeholder="gaming-posters"
              className="input input-sm input-bordered w-full font-mono text-xs"
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(toSlug(e.target.value));
              }}
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Parent Category
              </span>
            </label>
            <select
              className="select select-sm select-bordered w-full"
              value={parent}
              onChange={(e) => setParent(e.target.value)}
            >
              <option value="">None (Top-level Category)</option>
              {parentOptions.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Description
              </span>
            </label>
            <textarea
              rows={2}
              placeholder="Short description for storefront..."
              className="textarea textarea-sm textarea-bordered w-full"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Thumbnail Image
              </span>
            </label>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file);
                e.target.value = "";
              }}
            />
            {imageUrl ? (
              <div className="flex items-center gap-3 p-2 rounded-lg border border-base-300 bg-base-200/40">
                <img
                  src={imageUrl}
                  alt="Category preview"
                  className="w-12 h-12 rounded-md object-cover border border-base-300"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs truncate opacity-75">{imageUrl}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl("");
                    setImagePublicId("");
                  }}
                  className="btn btn-xs btn-ghost text-error"
                  title="Remove image"
                >
                  <LuX className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingImage}
                className="btn btn-sm btn-outline w-full gap-2"
              >
                <LuUpload className="w-3.5 h-3.5" />
                {uploadingImage ? "Uploading..." : "Upload Thumbnail"}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-medium">
                  Sort Order
                </span>
              </label>
              <input
                type="number"
                className="input input-sm input-bordered w-full"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              />
            </div>

            <div className="pt-5">
              <label className="label cursor-pointer justify-start gap-2.5 p-0">
                <input
                  type="checkbox"
                  className="toggle toggle-sm toggle-primary"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span className="label-text text-xs font-medium">Active</span>
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || uploadingImage}
            className="btn btn-sm btn-primary w-full"
          >
            {saveMutation.isPending
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "Create Category"}
          </button>
        </div>
      </div>

      {/* Right: Category Hierarchy List */}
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
    </div>
  );
};

export default CategoriesManager;
