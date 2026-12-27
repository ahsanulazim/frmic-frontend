"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { getProductById, type DashboardProduct } from "@/api/products";
import type { ProductFormValues } from "@/schema/productSchema";
import ProductForm from "./form/ProductForm";

const toDateInputValue = (value?: string | null) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
};

const normalizeProductToFormValues = (
  product: DashboardProduct,
): Partial<ProductFormValues> => ({
  title: product.title ?? "",
  slug: product.slug ?? "",
  subtitle: product.subtitle ?? "",
  description: product.description ?? "",
  productType: product.productType || "Framed Poster",
  brand: product.brand ?? "Framic",
  status: product.status ?? "draft",
  visibility: product.visibility ?? "public",
  isFeatured: Boolean(product.isFeatured),
  publishedAt: toDateInputValue(product.publishedAt),
  images: (product.images ?? []).map((img, idx) => ({
    url: img.url,
    publicId: img.publicId ?? undefined,
    alt: img.alt ?? "",
    isPrimary: Boolean(img.isPrimary),
    order: img.order ?? idx,
  })),
  videoUrl: product.videoUrl ?? "",
  regularPrice: product.regularPrice ?? 0,
  salePrice: product.salePrice ?? undefined,
  costPrice: product.costPrice ?? undefined,
  saleStartDate: toDateInputValue(product.saleStartDate),
  saleEndDate: toDateInputValue(product.saleEndDate),
  hasVariants: Boolean(product.hasVariants),
  variantOptions: (product.variantOptions ?? []).map((opt) => ({
    attributeId: opt.attributeId ?? undefined,
    name: opt.name,
    type: opt.type ?? "text",
    usedForVariations: opt.usedForVariations ?? true,
    values: opt.values ?? [],
    terms: (opt.terms ?? []).map((term) => ({
      label: term.label,
      colorHex: term.colorHex ?? "",
      imageUrl: term.imageUrl ?? "",
    })),
  })),
  variants: (product.variants ?? []).map((v) => ({
    sku: v.sku,
    options: v.options ?? {},
    regularPrice: v.regularPrice ?? 0,
    salePrice: v.salePrice ?? undefined,
    costPrice: v.costPrice ?? undefined,
    stock: v.stock ?? undefined,
    image: v.image ?? undefined,
    weightGrams: v.weightGrams ?? undefined,
    dimensions: {
      length: v.dimensions?.length ?? undefined,
      width: v.dimensions?.width ?? undefined,
      height: v.dimensions?.height ?? undefined,
    },
    description: v.description ?? "",
    isActive: v.isActive ?? true,
  })),
  specifications: (product.specifications ?? []).map((spec) => ({
    key: spec.key,
    value: spec.value,
  })),
  sku: product.sku ?? "",
  barcode: product.barcode ?? "",
  trackQuantity: product.trackQuantity ?? true,
  stock: product.stock ?? 0,
  lowStockThreshold: product.lowStockThreshold ?? 5,
  allowBackorder: Boolean(product.allowBackorder),
  weightGrams: product.weightGrams ?? undefined,
  dimensions: {
    length: product.dimensions?.length ?? undefined,
    width: product.dimensions?.width ?? undefined,
    height: product.dimensions?.height ?? undefined,
  },
  freeShipping: Boolean(product.freeShipping),
  isFragile: product.isFragile ?? true,
  category: product.category ?? "",
  categoryId: product.categoryId ? String(product.categoryId) : "",
  subcategory: product.subcategory ?? "",
  subcategoryId: product.subcategoryId ? String(product.subcategoryId) : "",
  collections: product.collections ?? [],
  tags: product.tags ?? [],
  seo: {
    metaTitle: product.seo?.metaTitle ?? "",
    metaDescription: product.seo?.metaDescription ?? "",
    ogImage: product.seo?.ogImage ?? "",
  },
});

const EditProductView = ({ productId }: { productId: string }) => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => getProductById(productId),
    enabled: Boolean(productId),
  });

  const initialValues = useMemo(
    () => (data?.product ? normalizeProductToFormValues(data.product) : undefined),
    [data?.product],
  );

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="skeleton h-64 w-full rounded-box" />
          <div className="skeleton h-52 w-full rounded-box" />
          <div className="skeleton h-48 w-full rounded-box" />
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="skeleton h-80 w-full rounded-box" />
          <div className="skeleton h-48 w-full rounded-box" />
        </div>
      </div>
    );
  }

  if (isError || !data?.product) {
    return (
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body items-center text-center py-12 space-y-3">
          <h2 className="text-lg font-bold text-error">
            {(error as any)?.response?.data?.message ||
              "Failed to load product details"}
          </h2>
          <p className="text-sm opacity-70">
            The product may have been deleted or you may not have permission to
            view it.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => refetch()}
              className="btn btn-sm btn-outline"
            >
              Retry
            </button>
            <Link href="/dashboard/products" className="btn btn-sm btn-primary">
              Back to Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ProductForm
      key={data.product._id}
      mode="edit"
      productId={data.product._id}
      initialValues={initialValues}
    />
  );
};

export default EditProductView;
