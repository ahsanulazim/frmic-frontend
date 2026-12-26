"use client";

import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import moment from "moment";
import Link from "next/link";
import { LuImage, LuPencil, LuTrash2 } from "react-icons/lu";
import {
  getAllProducts,
  type DashboardProduct,
  type ProductStatus,
} from "@/api/products";
import Pagination from "@/components/layout/Pagination";
import { ProductsTableSkeleton } from "@/components/skeleton/ProductsTableSkeleton";
import ProductDeleteModal from "./ProductDeleteModal";

interface ProductsTableProps {
  search?: string;
  status?: ProductStatus | "";
}

const ITEMS_PER_PAGE = 10;

const STATUS_BADGE_CLASSES: Record<ProductStatus, string> = {
  published: "badge-success",
  draft: "badge-ghost",
  scheduled: "badge-info",
  archived: "badge-warning",
};

const formatAddedDate = (isoDate: string) => {
  const parsed = moment(isoDate);
  return parsed.isValid() ? parsed.format("Do MMM, YYYY") : "—";
};

const getPrimaryImageUrl = (product: DashboardProduct) => {
  if (!product.images?.length) return "";
  const primary = product.images.find((img) => img.isPrimary);
  return primary?.url || product.images[0]?.url || "";
};

const getProductStockInfo = (product: DashboardProduct) => {
  if (!product.trackQuantity) {
    return { tracked: false, hasUnlimited: false, allUnlimited: false, total: 0 };
  }

  if (product.hasVariants && product.variants?.length) {
    const activeVariants = product.variants.filter((v) => v.isActive !== false);
    const list = activeVariants.length ? activeVariants : product.variants;
    const allUnlimited = list.every((v) => typeof v.stock !== "number");
    const hasUnlimited = list.some((v) => typeof v.stock !== "number");
    const total = list.reduce(
      (sum, v) => sum + (typeof v.stock === "number" ? v.stock : 0),
      0,
    );
    return { tracked: true, hasUnlimited, allUnlimited, total };
  }

  return {
    tracked: true,
    hasUnlimited: false,
    allUnlimited: false,
    total: product.stock ?? 0,
  };
};

const renderPrice = (product: DashboardProduct) => {
  if (product.hasVariants && product.variants?.length) {
    const activeVariants = product.variants.filter((v) => v.isActive !== false);
    const list = activeVariants.length ? activeVariants : product.variants;
    const prices = list.map((v) =>
      v.salePrice !== undefined && v.salePrice !== null
        ? v.salePrice
        : v.regularPrice,
    );
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    if (minPrice === maxPrice) {
      return (
        <span className="font-medium">
          <span className="font-hind-siliguri">৳</span>
          {minPrice.toLocaleString()}
        </span>
      );
    }

    return (
      <span className="font-medium whitespace-nowrap">
        <span className="font-hind-siliguri">৳</span>
        {minPrice.toLocaleString()} -{" "}
        <span className="font-hind-siliguri">৳</span>
        {maxPrice.toLocaleString()}
      </span>
    );
  }

  const hasSale =
    product.salePrice !== undefined &&
    product.salePrice !== null &&
    product.salePrice < product.regularPrice;

  if (hasSale) {
    return (
      <div className="whitespace-nowrap">
        <span className="font-medium">
          <span className="font-hind-siliguri">৳</span>
          {product.salePrice!.toLocaleString()}
        </span>
        <span className="ml-1.5 text-xs line-through opacity-50">
          <span className="font-hind-siliguri">৳</span>
          {product.regularPrice.toLocaleString()}
        </span>
      </div>
    );
  }

  return (
    <span className="font-medium">
      <span className="font-hind-siliguri">৳</span>
      {(product.regularPrice ?? 0).toLocaleString()}
    </span>
  );
};

const ProductsTable = ({ search = "", status = "" }: ProductsTableProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [productToDelete, setProductToDelete] =
    useState<DashboardProduct | null>(null);
  const deleteModalRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, status]);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["products", currentPage, ITEMS_PER_PAGE, search, status],
    queryFn: () =>
      getAllProducts({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search,
        status,
      }),
    placeholderData: keepPreviousData,
  });

  const openDeleteModal = (product: DashboardProduct) => {
    setProductToDelete(product);
    deleteModalRef.current?.showModal();
  };

  const handleProductDeleted = () => {
    setProductToDelete(null);
    if (data?.products.length === 1 && currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const products = data?.products ?? [];
  const pagination = data?.pagination;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);

  return (
    <div>
      <div className="overflow-x-auto rounded-box">
        <table className="table">
          <thead className="bg-base-200">
            <tr>
              <th>SL</th>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Added</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody
            className={
              isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
            }
          >
            {isLoading ? (
              <ProductsTableSkeleton ITEMS_PER_PAGE={ITEMS_PER_PAGE} />
            ) : isError ? (
              <tr>
                <td colSpan={8} className="py-10 text-center">
                  <div className="space-y-3">
                    <p className="text-error text-sm">
                      {(error as any)?.response?.data?.message ||
                        "Failed to load products."}
                    </p>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => refetch()}
                    >
                      Retry
                    </button>
                  </div>
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-sm opacity-70"
                >
                  {search.trim() || status
                    ? "No products found matching your filters."
                    : "No products added yet."}
                </td>
              </tr>
            ) : (
              products.map((product, index) => {
                const serial = (pagination?.from ?? 1) + index;
                const imageUrl = getPrimaryImageUrl(product);
                const stockInfo = getProductStockInfo(product);
                const lowStockThreshold = product.lowStockThreshold ?? 5;

                return (
                  <tr key={product._id}>
                    <td className="font-medium opacity-70">{serial}</td>
                    <td>
                      <div className="flex items-center gap-3 min-w-48">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={product.title}
                            className="h-11 w-11 shrink-0 rounded-lg bg-base-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-base-200 text-base-content/40">
                            <LuImage className="text-lg" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-medium line-clamp-1">
                            {product.title}
                          </div>
                          <div className="text-xs opacity-60 truncate">
                            {product.sku
                              ? `SKU: ${product.sku}`
                              : `/${product.slug}`}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="font-medium">
                        {product.category || "—"}
                      </div>
                      {product.subcategory ? (
                        <div className="text-xs opacity-60">
                          {product.subcategory}
                        </div>
                      ) : null}
                    </td>
                    <td>{renderPrice(product)}</td>
                    <td>
                      {!stockInfo.tracked ? (
                        <span className="badge badge-sm badge-ghost">
                          Untracked
                        </span>
                      ) : stockInfo.allUnlimited ? (
                        <span className="badge badge-sm badge-success">
                          Unlimited
                        </span>
                      ) : stockInfo.hasUnlimited ? (
                        <span className="badge badge-sm badge-success">
                          {stockInfo.total}+ in stock
                        </span>
                      ) : stockInfo.total <= 0 ? (
                        <span className="badge badge-sm badge-error">
                          Out of stock
                        </span>
                      ) : stockInfo.total <= lowStockThreshold ? (
                        <span className="badge badge-sm badge-warning">
                          {stockInfo.total} left
                        </span>
                      ) : (
                        <span className="badge badge-sm badge-success">
                          {stockInfo.total} in stock
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge badge-sm capitalize ${
                          STATUS_BADGE_CLASSES[product.status] || "badge-ghost"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap">
                      {formatAddedDate(product.createdAt)}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/products/${product._id}`}
                          className="btn btn-square btn-ghost btn-sm"
                          aria-label={`Edit ${product.title}`}
                        >
                          <LuPencil />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-square btn-error btn-sm"
                          aria-label={`Delete ${product.title}`}
                          onClick={() => openDeleteModal(product)}
                        >
                          <LuTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <span className="text-sm opacity-70">
          {pagination
            ? pagination.totalProducts > 0
              ? `Showing ${pagination.from} to ${pagination.to} of ${pagination.totalProducts} Products`
              : "Showing 0 Products"
            : "Loading products..."}
        </span>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          disabled={isLoading || isFetching}
        />
      </div>

      <ProductDeleteModal
        ref={deleteModalRef}
        product={productToDelete}
        onDeleted={handleProductDeleted}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
};

export default ProductsTable;
