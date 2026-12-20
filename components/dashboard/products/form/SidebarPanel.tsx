"use client";

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { LuEye, LuFolderTree, LuTag, LuX } from "react-icons/lu";
import type { ProductFormValues } from "@/schema/productSchema";

const DEFAULT_CATEGORIES = [
  "Gaming Posters",
  "Framed Wall Art",
  "Minimalist Posters",
  "Anime & Manga",
  "Movies & TV",
  "Music & Bands",
  "Abstract & Typography",
  "Custom Frames",
];

const DEFAULT_COLLECTIONS = [
  "Best Sellers",
  "Gaming Posters",
  "New Arrivals",
  "Limited Edition",
  "Featured Frames",
];

const SidebarPanel = () => {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ProductFormValues>();

  const status = watch("status");
  const title = watch("title") || "Untitled Product";
  const category = watch("category") || "Category";
  const regularPrice = watch("regularPrice") || 0;
  const salePrice = watch("salePrice");
  const images = watch("images") ?? [];
  const collections = watch("collections") ?? [];
  const tags = watch("tags") ?? [];

  const [tagInput, setTagInput] = useState("");
  const [customCategoryMode, setCustomCategoryMode] = useState(false);

  const primaryImage =
    images.find((img) => img.isPrimary)?.url || images[0]?.url || "";

  const effectivePrice =
    salePrice !== undefined && salePrice > 0 && salePrice < regularPrice
      ? salePrice
      : regularPrice;

  const discountPercent =
    regularPrice > 0 && salePrice !== undefined && salePrice < regularPrice
      ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
      : 0;

  const toggleCollection = (col: string) => {
    const exists = collections.includes(col);
    const updated = exists
      ? collections.filter((c) => c !== col)
      : [...collections, col];
    setValue("collections", updated, { shouldDirty: true });
  };

  const addTag = () => {
    const trimmed = tagInput.trim().toLowerCase();
    if (!trimmed) return;
    if (!tags.includes(trimmed)) {
      setValue("tags", [...tags, trimmed], { shouldDirty: true });
    }
    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    setValue(
      "tags",
      tags.filter((t) => t !== tagToRemove),
      { shouldDirty: true },
    );
  };

  return (
    <div className="space-y-5 lg:sticky lg:top-5">
      {/* Publishing & Status */}
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-3">
          <h2 className="font-bold text-base">Publishing & Visibility</h2>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">Status</span>
            </label>
            <select
              className="select select-sm select-bordered w-full"
              {...register("status")}
            >
              <option value="draft">Draft</option>
              <option value="published">Published (Live)</option>
              <option value="scheduled">Scheduled</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {status === "scheduled" && (
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-medium">
                  Publish Date & Time *
                </span>
              </label>
              <input
                type="datetime-local"
                className="input input-sm input-bordered w-full"
                {...register("publishedAt")}
              />
              {errors.publishedAt && (
                <p className="text-error text-xs mt-1">
                  {errors.publishedAt.message}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">Visibility</span>
            </label>
            <select
              className="select select-sm select-bordered w-full"
              {...register("visibility")}
            >
              <option value="public">Public (Storefront)</option>
              <option value="featured">Featured</option>
              <option value="hidden">Hidden (Direct Link Only)</option>
            </select>
          </div>

          <label className="label cursor-pointer justify-start gap-2.5 pt-1">
            <input
              type="checkbox"
              className="checkbox checkbox-sm"
              {...register("isFeatured")}
            />
            <span className="label-text text-xs font-medium">
              Highlight as Featured Product
            </span>
          </label>
        </div>
      </div>

      {/* Organization */}
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-1.5">
              <LuFolderTree className="w-4 h-4 text-brand-primary" />{" "}
              Organization
            </h2>
            <button
              type="button"
              onClick={() => setCustomCategoryMode((prev) => !prev)}
              className="btn btn-xs btn-link p-0 h-auto min-h-0"
            >
              {customCategoryMode ? "Select Preset" : "Custom"}
            </button>
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">Category *</span>
            </label>
            {customCategoryMode ? (
              <input
                type="text"
                placeholder="Enter custom category"
                className="input input-sm input-bordered w-full"
                {...register("category")}
              />
            ) : (
              <select
                className="select select-sm select-bordered w-full"
                {...register("category")}
              >
                <option value="">Select category...</option>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
            {errors.category && (
              <p className="text-error text-xs mt-1">
                {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Subcategory (Optional)
              </span>
            </label>
            <input
              type="text"
              placeholder="e.g. Valorant, Retro, Wood Frame"
              className="input input-sm input-bordered w-full"
              {...register("subcategory")}
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Collections
              </span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DEFAULT_COLLECTIONS.map((col) => {
                const active = collections.includes(col);
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => toggleCollection(col)}
                    className={`badge badge-sm cursor-pointer transition-colors py-2.5 ${
                      active
                        ? "bg-brand-secondary text-white"
                        : "badge-soft opacity-75 hover:opacity-100"
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium flex items-center gap-1">
                <LuTag className="w-3.5 h-3.5" /> Tags
              </span>
            </label>
            <div className="join w-full">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Type tag & press Enter"
                className="input input-sm input-bordered join-item w-full"
              />
              <button
                type="button"
                onClick={addTag}
                className="btn btn-sm btn-outline join-item"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="badge badge-sm badge-neutral gap-1 py-2.5"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="hover:text-error"
                    >
                      <LuX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Product Card Preview */}
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-3">
          <h2 className="font-bold text-sm flex items-center gap-1.5 opacity-80">
            <LuEye className="w-4 h-4" /> Storefront Card Preview
          </h2>
          <div className="border border-base-300 rounded-box overflow-hidden bg-base-100">
            <div className="relative aspect-4/3 bg-base-200 flex items-center justify-center">
              {primaryImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={primaryImage}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs opacity-40">No image uploaded</span>
              )}
              {discountPercent > 0 && (
                <span className="badge badge-sm badge-error text-white absolute top-2 left-2">
                  -{discountPercent}%
                </span>
              )}
            </div>
            <div className="p-3 space-y-1">
              <p className="text-[11px] uppercase tracking-wider opacity-60">
                {category}
              </p>
              <h3 className="font-semibold text-sm line-clamp-1">{title}</h3>
              <div className="flex items-center gap-2 pt-0.5">
                <span className="font-bold text-sm text-brand-primary">
                  ৳{effectivePrice.toLocaleString()}
                </span>
                {discountPercent > 0 && (
                  <span className="text-xs line-through opacity-50">
                    ৳{regularPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SidebarPanel;
