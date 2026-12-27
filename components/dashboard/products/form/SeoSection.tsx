"use client";

import { useFormContext } from "react-hook-form";
import { LuGlobe, LuSearch } from "react-icons/lu";
import type { ProductFormValues } from "@/schema/productSchema";

const SeoSection = () => {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ProductFormValues>();

  const title = watch("title") || "";
  const slug = watch("slug") || "product-slug";
  const subtitle = watch("subtitle") || "";
  const metaTitle = watch("seo.metaTitle") || "";
  const metaDescription = watch("seo.metaDescription") || "";
  const images = watch("images") ?? [];

  const previewTitle = metaTitle || title || "Product Title Preview";
  const previewDescription =
    metaDescription ||
    subtitle ||
    "Add a compelling meta description to improve click-through rates from Google search results.";

  const primaryImage =
    images.find((img) => img.isPrimary)?.url || images[0]?.url || "";

  return (
    <div className="card bg-base-100 border border-base-300">
      <div className="card-body p-5 space-y-4">
        <div className="flex items-center gap-2">
          <LuGlobe className="w-5 h-5 text-brand-primary" />
          <div>
            <h2 className="font-bold text-base">SEO & Social Sharing</h2>
            <p className="text-xs opacity-70">
              Optimize how this product appears on Google & social media
            </p>
          </div>
        </div>

        {/* Google Search Snippet Preview */}
        <div className="p-4 rounded-box bg-base-200/50 border border-base-300 space-y-1">
          <div className="flex items-center gap-1.5 text-xs opacity-70 mb-1">
            <LuSearch className="w-3.5 h-3.5" /> Search Engine Preview
          </div>
          <p className="text-xs text-success truncate">
            https://framic.studiojonaki.com/frames/{slug}
          </p>
          <p className="text-base font-medium text-primary line-clamp-1">
            {previewTitle}
          </p>
          <p className="text-xs opacity-75 line-clamp-2">
            {previewDescription}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="label py-1">
              <span className="label-text text-xs font-medium">Meta Title</span>
            </label>
            <span
              className={`text-[11px] ${
                metaTitle.length > 60 ? "text-warning" : "opacity-60"
              }`}
            >
              {metaTitle.length}/70
            </span>
          </div>
          <input
            type="text"
            maxLength={70}
            placeholder={title || "SEO title (defaults to product title)"}
            className="input input-sm input-bordered w-full"
            {...register("seo.metaTitle")}
          />
          {errors.seo?.metaTitle && (
            <p className="text-error text-xs mt-1">
              {errors.seo.metaTitle.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Meta Description
              </span>
            </label>
            <span
              className={`text-[11px] ${
                metaDescription.length > 155 ? "text-warning" : "opacity-60"
              }`}
            >
              {metaDescription.length}/165
            </span>
          </div>
          <textarea
            rows={3}
            maxLength={165}
            placeholder="Brief summary for search engines..."
            className="textarea textarea-sm textarea-bordered w-full"
            {...register("seo.metaDescription")}
          />
          {errors.seo?.metaDescription && (
            <p className="text-error text-xs mt-1">
              {errors.seo.metaDescription.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Social Share (OG) Image URL
              </span>
            </label>
            {primaryImage && (
              <button
                type="button"
                onClick={() =>
                  setValue("seo.ogImage", primaryImage, { shouldDirty: true })
                }
                className="btn btn-xs btn-link p-0 h-auto min-h-0"
              >
                Use Primary Image
              </button>
            )}
          </div>
          <input
            type="url"
            placeholder="https://... (defaults to primary product image)"
            className="input input-sm input-bordered w-full"
            {...register("seo.ogImage")}
          />
        </div>
      </div>
    </div>
  );
};

export default SeoSection;
