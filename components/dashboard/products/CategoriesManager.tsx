"use client";

import { useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SubmitHandler, useForm } from "react-hook-form";
import { LuFolderTree, LuUpload, LuX } from "react-icons/lu";
import { toast } from "sonner";
import {
  createCategory,
  getAllCategories,
  updateCategory,
  type ProductCategory,
} from "@/api/categories";
import { uploadImageToCloudinary } from "@/api/products";
import CategoriesList from "@/components/dashboard/products/CategoriesList";
import { categorySchema, type CategoryFormData } from "@/schema/categorySchema";

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const DEFAULT_FORM_VALUES: CategoryFormData = {
  name: "",
  slug: "",
  parent: "",
  description: "",
  imageUrl: "",
  imagePublicId: "",
  sortOrder: 0,
  isActive: true,
};

const CategoriesManager = () => {
  const queryClient = useQueryClient();
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: DEFAULT_FORM_VALUES,
  });

  const imageUrl = watch("imageUrl");

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => getAllCategories({ includeCounts: true }),
  });

  const resetForm = () => {
    setEditingId(null);
    setSlugEdited(false);
    reset(DEFAULT_FORM_VALUES);
  };

  const handleImageUpload = async (file: File) => {
    try {
      setUploadingImage(true);
      const uploaded = await uploadImageToCloudinary(file);
      setValue("imageUrl", uploaded.url);
      setValue("imagePublicId", uploaded.publicId);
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
    mutationFn: async (data: CategoryFormData) => {
      const trimmedName = data.name.trim();
      const payload = {
        name: trimmedName,
        slug: data.slug.trim() || toSlug(trimmedName),
        parent: data.parent || null,
        description: data.description.trim(),
        image: { url: data.imageUrl, publicId: data.imagePublicId },
        isActive: data.isActive,
        sortOrder: data.sortOrder,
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

  const onSubmit: SubmitHandler<CategoryFormData> = (data) => {
    saveMutation.mutate(data);
  };

  const startEdit = (cat: ProductCategory) => {
    setEditingId(cat._id);
    setSlugEdited(true);
    reset({
      name: cat.name,
      slug: cat.slug,
      parent: cat.parent || "",
      description: cat.description || "",
      imageUrl: cat.image?.url || "",
      imagePublicId: cat.image?.publicId || "",
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive ?? true,
    });
  };

  const startAddSubcategory = (parentCat: ProductCategory) => {
    setEditingId(null);
    setSlugEdited(false);
    reset({
      ...DEFAULT_FORM_VALUES,
      parent: parentCat._id,
    });
  };

  // Top-level categories for Parent dropdown (exclude self when editing)
  const parentOptions = useMemo(
    () =>
      categories.filter(
        (cat) => !cat.parent && (!editingId || cat._id !== editingId),
      ),
    [categories, editingId],
  );

  const nameField = register("name", {
    onChange: (e) => {
      if (!slugEdited) {
        setValue("slug", toSlug(e.target.value));
      }
    },
  });

  const slugField = register("slug", {
    onChange: (e) => {
      setSlugEdited(true);
      setValue("slug", toSlug(e.target.value));
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Add / Edit Form */}
      <div className="lg:col-span-4 card bg-base-100 border border-base-300">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="card-body p-5 space-y-4"
        >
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
              className={`input input-sm input-bordered w-full ${
                errors.name ? "input-error" : ""
              }`}
              {...nameField}
            />
            {errors.name && (
              <p className="text-error text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">Slug</span>
            </label>
            <input
              type="text"
              placeholder="gaming-posters"
              className="input input-sm input-bordered w-full font-mono text-xs"
              {...slugField}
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
              {...register("parent")}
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
              {...register("description")}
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
                    setValue("imageUrl", "");
                    setValue("imagePublicId", "");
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
                className={`input input-sm input-bordered w-full ${
                  errors.sortOrder ? "input-error" : ""
                }`}
                {...register("sortOrder", {
                  setValueAs: (v) =>
                    v === "" || Number.isNaN(Number(v)) ? 0 : Number(v),
                })}
              />
              {errors.sortOrder && (
                <p className="text-error text-xs mt-1">
                  {errors.sortOrder.message}
                </p>
              )}
            </div>

            <div className="pt-5">
              <label className="label cursor-pointer justify-start gap-2.5 p-0">
                <input
                  type="checkbox"
                  className="toggle toggle-sm toggle-primary"
                  {...register("isActive")}
                />
                <span className="label-text text-xs font-medium">Active</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saveMutation.isPending || uploadingImage}
            className="btn btn-success w-full"
          >
            {saveMutation.isPending
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "Create Category"}
          </button>
        </form>
      </div>

      {/* Right: Category Hierarchy List */}
      <CategoriesList
        categories={categories}
        isLoading={isLoading}
        onEdit={startEdit}
        onAddSubcategory={startAddSubcategory}
        onDeleted={(deletedId) => {
          if (editingId === deletedId) {
            resetForm();
          }
        }}
      />
    </div>
  );
};

export default CategoriesManager;
