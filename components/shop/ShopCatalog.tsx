"use client";

import type { GlobalAttribute } from "@/api/attributes";
import type { ProductCategory } from "@/api/categories";
import {
  getAllProducts,
  type DashboardProduct,
  type GetAllProductsResponse,
  type ProductsPagination,
} from "@/api/products";
import ProductCard from "@/components/layout/ProductCard";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LuChevronLeft,
  LuChevronRight,
  LuSlidersHorizontal,
  LuX,
} from "react-icons/lu";
import ShopFilterSidebar from "./ShopFilterSidebar";

interface ShopCatalogProps {
  title: string;
  categorySlug?: string;
  showCategoryFilter: boolean;
  categories: ProductCategory[];
  attributes: GlobalAttribute[];
  initialData: GetAllProductsResponse;
}

const SORT_OPTIONS = [
  { label: "Default Sorting", value: "default" },
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Name: A to Z", value: "title_asc" },
];

const parseAttributesParam = (raw: string | null): Record<string, string[]> => {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const result: Record<string, string[]> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (Array.isArray(v) && v.length > 0) {
          result[k] = v.map(String);
        }
      }
      return result;
    }
  } catch {
    // ignore malformed JSON
  }
  return {};
};

const ShopCatalog = ({
  title,
  categorySlug,
  showCategoryFilter,
  categories,
  attributes,
  initialData,
}: ShopCatalogProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const priceCeiling = Math.max(initialData.facets?.maxPrice ?? 0, 0);

  const [products, setProducts] = useState<DashboardProduct[]>(
    initialData.products,
  );
  const [pagination, setPagination] = useState<ProductsPagination>(
    initialData.pagination,
  );
  const [dynamicCeiling, setDynamicCeiling] = useState<number>(priceCeiling);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const isFirstRender = useRef(true);

  // Derive active state from URL searchParams
  const selectedCategories = useMemo(() => {
    const raw = searchParams.get("categories");
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  const minPrice = useMemo(() => {
    const raw = searchParams.get("minPrice");
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isNaN(n) ? 0 : Math.max(0, n);
  }, [searchParams]);

  const maxPrice = useMemo(() => {
    const raw = searchParams.get("maxPrice");
    if (!raw) return dynamicCeiling;
    const n = Number(raw);
    return Number.isNaN(n) ? dynamicCeiling : Math.min(dynamicCeiling, n);
  }, [searchParams, dynamicCeiling]);

  const selectedAttributes = useMemo(
    () => parseAttributesParam(searchParams.get("attributes")),
    [searchParams],
  );

  const selectedAvailability = useMemo(() => {
    const raw = searchParams.get("availability");
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  const searchQuery = searchParams.get("search")?.trim() || "";
  const sort = searchParams.get("sort") || "default";
  const page = Math.max(Number(searchParams.get("page")) || 1, 1);

  const updateUrlParams = useCallback(
    (mutator: (params: URLSearchParams) => void, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      mutator(next);
      if (resetPage) {
        next.delete("page");
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  // Fetch products whenever URL params change (skip initial SSR hydration)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let cancelled = false;
    const fetchFiltered = async () => {
      setIsLoading(true);
      try {
        const res = await getAllProducts({
          page,
          limit: 12,
          status: "published",
          visibility: "public,featured",
          ...(searchQuery ? { search: searchQuery } : {}),
          ...(categorySlug ? { categorySlug } : {}),
          ...(selectedCategories.length > 0 && showCategoryFilter
            ? { categories: selectedCategories.join(",") }
            : {}),
          ...(searchParams.get("minPrice") !== null ? { minPrice } : {}),
          ...(searchParams.get("maxPrice") !== null ? { maxPrice } : {}),
          ...(selectedAvailability.length > 0
            ? { availability: selectedAvailability.join(",") }
            : {}),
          ...(Object.keys(selectedAttributes).length > 0
            ? { attributes: JSON.stringify(selectedAttributes) }
            : {}),
          ...(sort !== "default" ? { sort } : {}),
        });

        if (!cancelled) {
          setProducts(res.products ?? []);
          setPagination(res.pagination);
          if (typeof res.facets?.maxPrice === "number") {
            setDynamicCeiling(res.facets.maxPrice);
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchFiltered();
    return () => {
      cancelled = true;
    };
  }, [
    page,
    categorySlug,
    selectedCategories,
    showCategoryFilter,
    minPrice,
    maxPrice,
    selectedAvailability,
    selectedAttributes,
    searchQuery,
    sort,
    searchParams,
  ]);

  const handleToggleCategory = (slug: string) => {
    updateUrlParams((params) => {
      const next = selectedCategories.includes(slug)
        ? selectedCategories.filter((c) => c !== slug)
        : [...selectedCategories, slug];
      if (next.length > 0) {
        params.set("categories", next.join(","));
      } else {
        params.delete("categories");
      }
    });
  };

  const handlePriceChange = useCallback(
    (min: number, max: number) => {
      updateUrlParams((params) => {
        if (min > 0) {
          params.set("minPrice", String(min));
        } else {
          params.delete("minPrice");
        }
        if (max < dynamicCeiling) {
          params.set("maxPrice", String(max));
        } else {
          params.delete("maxPrice");
        }
      });
    },
    [dynamicCeiling, updateUrlParams],
  );

  const handleToggleAttribute = (attrName: string, termLabel: string) => {
    updateUrlParams((params) => {
      const current = selectedAttributes[attrName] ?? [];
      const nextForAttr = current.includes(termLabel)
        ? current.filter((t) => t !== termLabel)
        : [...current, termLabel];

      const nextAttrs = { ...selectedAttributes };
      if (nextForAttr.length > 0) {
        nextAttrs[attrName] = nextForAttr;
      } else {
        delete nextAttrs[attrName];
      }

      if (Object.keys(nextAttrs).length > 0) {
        params.set("attributes", JSON.stringify(nextAttrs));
      } else {
        params.delete("attributes");
      }
    });
  };

  const handleToggleAvailability = (value: string) => {
    updateUrlParams((params) => {
      const next = selectedAvailability.includes(value)
        ? selectedAvailability.filter((v) => v !== value)
        : [...selectedAvailability, value];
      if (next.length > 0) {
        params.set("availability", next.join(","));
      } else {
        params.delete("availability");
      }
    });
  };

  const handleSortChange = (value: string) => {
    updateUrlParams((params) => {
      if (value && value !== "default") {
        params.set("sort", value);
      } else {
        params.delete("sort");
      }
    });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages || newPage === page) {
      return;
    }
    updateUrlParams((params) => {
      if (newPage > 1) {
        params.set("page", String(newPage));
      } else {
        params.delete("page");
      }
    }, false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleClearAll = () => {
    router.replace(pathname, { scroll: false });
  };

  // Build Active Filter chips
  const activeChips: Array<{
    key: string;
    label: string;
    onRemove: () => void;
  }> = [];

  if (searchQuery) {
    activeChips.push({
      key: "search",
      label: `Search: "${searchQuery}"`,
      onRemove: () =>
        updateUrlParams((params) => {
          params.delete("search");
        }),
    });
  }

  if (showCategoryFilter) {
    selectedCategories.forEach((slug) => {
      const cat = categories.find((c) => c.slug === slug);
      activeChips.push({
        key: `cat-${slug}`,
        label: cat ? cat.name : slug,
        onRemove: () => handleToggleCategory(slug),
      });
    });
  }

  const hasPriceFilter =
    searchParams.get("minPrice") !== null ||
    searchParams.get("maxPrice") !== null;
  if (hasPriceFilter && dynamicCeiling > 0) {
    activeChips.push({
      key: "price",
      label: `Price : ৳${minPrice.toLocaleString()} - ৳${maxPrice.toLocaleString()}`,
      onRemove: () =>
        updateUrlParams((params) => {
          params.delete("minPrice");
          params.delete("maxPrice");
        }),
    });
  }

  Object.entries(selectedAttributes).forEach(([attrName, terms]) => {
    terms.forEach((term) => {
      activeChips.push({
        key: `attr-${attrName}-${term}`,
        label: `${attrName}: ${term}`,
        onRemove: () => handleToggleAttribute(attrName, term),
      });
    });
  });

  selectedAvailability.forEach((avail) => {
    activeChips.push({
      key: `avail-${avail}`,
      label: avail === "in_stock" ? "In Stock" : "Out of Stock",
      onRemove: () => handleToggleAvailability(avail),
    });
  });

  // Pagination numbers with ellipsis
  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages;
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages: Array<number | "ellipsis"> = [1];
    if (page > 3) pages.push("ellipsis");
    for (
      let p = Math.max(2, page - 1);
      p <= Math.min(total - 1, page + 1);
      p++
    ) {
      pages.push(p);
    }
    if (page < total - 2) pages.push("ellipsis");
    pages.push(total);
    return pages;
  }, [page, pagination.totalPages]);

  return (
    <div className="min-h-screen bg-base-100">
      {/* Top Banner Header */}
      <header className="relative overflow-hidden bg-[#faf7f5] border-b border-base-200 px-5 pb-10 pt-25">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(#7b1f12 1px, transparent 1px), radial-gradient(#c89b6d 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            backgroundPosition: "0 0, 14px 14px",
          }}
        />
        <div className="relative max-w-360 mx-auto px-5 text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl font-bold text-base-content">
            {title}
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-xs sm:text-sm text-base-content/65"
          >
            <Link href="/" className="hover:text-brand-primary transition">
              Home
            </Link>
            <span>/</span>
            {categorySlug ? (
              <>
                <Link
                  href="/frames"
                  className="hover:text-brand-primary transition"
                >
                  Frames
                </Link>
                <span>/</span>
                <span className="text-brand-primary font-medium">{title}</span>
              </>
            ) : (
              <span className="text-brand-primary font-medium">Frames</span>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="bg-base-300">
        <div className="max-w-360 mx-auto px-5 py-8 lg:py-10">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 shrink-0">
              <ShopFilterSidebar
                showCategoryFilter={showCategoryFilter}
                categories={categories}
                selectedCategories={selectedCategories}
                onToggleCategory={handleToggleCategory}
                priceCeiling={dynamicCeiling}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onPriceChange={handlePriceChange}
                attributes={attributes}
                selectedAttributes={selectedAttributes}
                onToggleAttribute={handleToggleAttribute}
                selectedAvailability={selectedAvailability}
                onToggleAvailability={handleToggleAvailability}
              />
            </aside>

            {/* Right Product Area */}
            <div className="flex-1 min-w-0">
              {/* Top Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="btn btn-sm btn-outline border-base-300 lg:hidden"
                  >
                    <LuSlidersHorizontal />
                    Filters
                  </button>
                  <p className="max-sm:hidden text-sm text-base-content/75">
                    Showing{" "}
                    <span className="font-medium text-base-content">
                      {pagination.from}-{pagination.to}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-base-content">
                      {pagination.totalProducts}
                    </span>{" "}
                    results
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="shop-sort"
                    className="text-sm text-base-content/70 whitespace-nowrap"
                  >
                    Sort by :
                  </label>
                  <select
                    id="shop-sort"
                    value={sort}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="select select-sm select-bordered bg-base-100 rounded-full border-base-300 text-sm focus:outline-none focus:border-brand-primary"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  <span className="text-sm font-medium text-base-content/75 mr-1">
                    Active Filter
                  </span>
                  {activeChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.onRemove}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-brand-secondary/35 text-base-content hover:bg-brand-secondary/55 transition cursor-pointer"
                    >
                      <span>{chip.label}</span>
                      <LuX className="w-3.5 h-3.5" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs font-medium text-brand-primary underline underline-offset-2 hover:text-brand-primary-hover ml-1 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Product Grid */}
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="card bg-base-100 border border-base-200 overflow-hidden"
                    >
                      <div className="skeleton aspect-square w-full rounded-none" />
                      <div className="card-body space-y-3">
                        <div className="skeleton h-4 w-3/4" />
                        <div className="skeleton h-5 w-1/3" />
                        <div className="skeleton h-10 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="border border-dashed border-base-300 rounded-2xl py-16 px-6 text-center space-y-3">
                  <p className="text-lg font-semibold text-base-content">
                    No products found
                  </p>
                  <p className="text-sm text-base-content/65 max-w-md mx-auto">
                    Try adjusting or clearing your active filters to see more
                    frames.
                  </p>
                  {activeChips.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="btn btn-sm btn-brand-primary mt-2"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-10">
                  <button
                    type="button"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={!pagination.hasPrevPage}
                    aria-label="Previous page"
                    className="btn btn-circle btn-sm btn-ghost disabled:opacity-35"
                  >
                    <LuChevronLeft className="w-4 h-4" />
                  </button>

                  {pageNumbers.map((item, idx) =>
                    item === "ellipsis" ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-2 text-sm text-base-content/50"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handlePageChange(item)}
                        className={`btn btn-circle btn-sm border-none ${
                          item === page
                            ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                            : "btn-ghost text-base-content/80"
                        }`}
                      >
                        {item}
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={!pagination.hasNextPage}
                    aria-label="Next page"
                    className="btn btn-circle btn-sm btn-ghost disabled:opacity-35"
                  >
                    <LuChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-base-300 p-5 overflow-y-auto shadow-xl z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-base">Select Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn btn-sm btn-circle btn-ghost"
                aria-label="Close filters"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>
            <ShopFilterSidebar
              showCategoryFilter={showCategoryFilter}
              categories={categories}
              selectedCategories={selectedCategories}
              onToggleCategory={handleToggleCategory}
              priceCeiling={dynamicCeiling}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onPriceChange={handlePriceChange}
              attributes={attributes}
              selectedAttributes={selectedAttributes}
              onToggleAttribute={handleToggleAttribute}
              selectedAvailability={selectedAvailability}
              onToggleAvailability={handleToggleAvailability}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopCatalog;
