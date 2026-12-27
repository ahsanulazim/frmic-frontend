"use client";

import { getAllProducts, type DashboardProduct } from "@/api/products";
import {
  addMyRecentSearch,
  clearMyRecentSearches,
  deleteMyRecentSearch,
  getMyRecentSearches,
} from "@/api/users";
import { useAuth } from "@/context/AuthProvider";
import { resolveLowestProductPrice } from "@/lib/productPricing";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LuArrowRight, LuClock, LuSearch, LuTrash2, LuX } from "react-icons/lu";

const GUEST_RECENT_SEARCHES_KEY = "framic_recent_searches";
const MAX_RECENT_SEARCHES = 8;
const MODAL_RESULT_LIMIT = 6;

const readGuestRecentSearches = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
};

const writeGuestRecentSearches = (items: string[]) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GUEST_RECENT_SEARCHES_KEY,
      JSON.stringify(items.slice(0, MAX_RECENT_SEARCHES)),
    );
  } catch {
    // Ignore storage quota errors
  }
};

const isProductOutOfStock = (product: DashboardProduct): boolean => {
  if (product.trackQuantity === false || product.allowBackorder) return false;
  if (product.hasVariants) {
    const activeVariants = (product.variants ?? []).filter(
      (v) => v.isActive !== false,
    );
    if (activeVariants.length === 0) return false;
    return activeVariants.every(
      (v) => typeof v.stock === "number" && v.stock <= 0,
    );
  }
  return (product.stock ?? 0) <= 0;
};

interface SearchModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  openSignal?: number;
}

const SearchModal = ({ ref, openSignal = 0 }: SearchModalProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, loading: authLoading } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [guestRecents, setGuestRecents] = useState<string[]>([]);

  const isLoggedIn = Boolean(user);

  // Sync guest recent searches from localStorage when not logged in
  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      setGuestRecents(readGuestRecentSearches());
    }
  }, [authLoading, isLoggedIn, openSignal]);

  // Focus input when modal opens
  useEffect(() => {
    if (openSignal > 0) {
      setActiveIndex(-1);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [openSignal]);

  // Debounce search input
  useEffect(() => {
    const trimmed = query.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
      setActiveIndex(-1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Logged-in user recent searches from DB
  const { data: dbRecents = [] } = useQuery({
    queryKey: ["my-recent-searches", user?.uid],
    queryFn: getMyRecentSearches,
    enabled: !authLoading && isLoggedIn && openSignal > 0,
    staleTime: 60_000,
  });

  const recentSearches = isLoggedIn ? dbRecents : guestRecents;

  // Live product search
  const {
    data: searchData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["modal-product-search", debouncedQuery],
    queryFn: () =>
      getAllProducts({
        search: debouncedQuery,
        limit: MODAL_RESULT_LIMIT,
        page: 1,
        status: "published",
        visibility: "public,featured",
      }),
    enabled: debouncedQuery.length > 0,
    staleTime: 30_000,
  });

  const products = searchData?.products ?? [];
  const totalProducts = searchData?.pagination?.totalProducts ?? 0;
  const showResults = debouncedQuery.length > 0;
  const showLoading =
    query.trim().length > 0 &&
    (query.trim() !== debouncedQuery || isLoading || isFetching);

  const closeModal = () => {
    ref.current?.close();
  };

  const persistRecentSearch = (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;

    if (isLoggedIn) {
      addMyRecentSearch(cleaned)
        .then((updated) => {
          queryClient.setQueryData(["my-recent-searches", user?.uid], updated);
        })
        .catch(() => {
          // Non-fatal
        });
    } else {
      const normalized = cleaned.toLowerCase();
      const next = [
        cleaned,
        ...guestRecents.filter((item) => item.toLowerCase() !== normalized),
      ].slice(0, MAX_RECENT_SEARCHES);
      setGuestRecents(next);
      writeGuestRecentSearches(next);
    }
  };

  const handleRemoveRecent = (term: string) => {
    if (isLoggedIn) {
      deleteMyRecentSearch(term)
        .then((updated) => {
          queryClient.setQueryData(["my-recent-searches", user?.uid], updated);
        })
        .catch(() => {
          // Non-fatal
        });
    } else {
      const normalized = term.toLowerCase();
      const next = guestRecents.filter(
        (item) => item.toLowerCase() !== normalized,
      );
      setGuestRecents(next);
      writeGuestRecentSearches(next);
    }
  };

  const handleClearAllRecents = () => {
    if (isLoggedIn) {
      clearMyRecentSearches()
        .then(() => {
          queryClient.setQueryData(["my-recent-searches", user?.uid], []);
        })
        .catch(() => {
          // Non-fatal
        });
    } else {
      setGuestRecents([]);
      writeGuestRecentSearches([]);
    }
  };

  const navigateToProduct = (product: DashboardProduct) => {
    const term = query.trim();
    if (term) persistRecentSearch(term);
    closeModal();
    const categorySlug = product.categorySlug || "all";
    router.push(`/frames/${categorySlug}/${product.slug}`);
  };

  const navigateToAllResults = (termOverride?: string) => {
    const term = (termOverride ?? query).trim();
    if (!term) return;
    persistRecentSearch(term);
    closeModal();
    router.push(`/frames?search=${encodeURIComponent(term)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      if (products.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % products.length);
    } else if (e.key === "ArrowUp") {
      if (products.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? products.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && products[activeIndex]) {
        navigateToProduct(products[activeIndex]);
      } else if (query.trim()) {
        navigateToAllResults();
      }
    }
  };

  return (
    <dialog ref={ref} className="modal modal-top sm:modal-middle">
      <div className="modal-box w-full max-w-2xl p-0 overflow-hidden bg-base-100 shadow-2xl">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-base-200">
          <LuSearch className="size-5 text-base-content/60 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search frames, posters, botanical art..."
            className="w-full bg-transparent text-base outline-none placeholder:text-base-content/45"
            aria-label="Search products"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDebouncedQuery("");
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="btn btn-ghost btn-xs btn-circle"
            >
              <LuX className="size-4" />
            </button>
          )}
          <button
            type="button"
            onClick={closeModal}
            className="btn btn-error btn-soft btn-sm"
            aria-label="Close search modal"
          >
            Close
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[65vh] overflow-y-auto p-4">
          {!showResults ? (
            /* Empty Input State: Recent Searches */
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-base-content/60">
                  Recent Searches
                </span>
                {recentSearches.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllRecents}
                    className="btn btn-ghost btn-xs text-error/80 hover:text-error gap-1"
                  >
                    <LuTrash2 className="size-3.5" />
                    Clear all
                  </button>
                )}
              </div>

              {recentSearches.length === 0 ? (
                <p className="text-sm text-base-content/50 py-6 text-center">
                  Start typing to search products by name, category, or tags.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <div
                      key={term}
                      className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/50 pl-3 pr-1.5 py-1 text-sm hover:border-brand-primary/50 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setQuery(term);
                          setDebouncedQuery(term);
                          inputRef.current?.focus();
                        }}
                        className="inline-flex items-center gap-1.5 text-left"
                      >
                        <LuClock className="size-3.5 text-base-content/50" />
                        <span>{term}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveRecent(term)}
                        aria-label={`Remove ${term}`}
                        className="btn btn-ghost btn-xs btn-circle size-5 min-h-0"
                      >
                        <LuX className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : showLoading ? (
            /* Loading Skeleton */
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2">
                  <div className="skeleton size-14 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-2/3" />
                    <div className="skeleton h-3 w-1/3" />
                  </div>
                  <div className="skeleton h-4 w-16" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            /* No Results State */
            <div className="py-10 text-center space-y-2">
              <p className="text-base font-medium text-base-content">
                No products found for &ldquo;{debouncedQuery}&rdquo;
              </p>
              <p className="text-sm text-base-content/60">
                Try checking your spelling or using a different keyword.
              </p>
            </div>
          ) : (
            /* Product Results */
            <div className="space-y-1">
              {products.map((product, index) => {
                const primaryImage =
                  product.images?.find((img) => img.isPrimary) ??
                  product.images?.[0];
                const imageUrl =
                  primaryImage?.url || "/product/Botanical-Art.png";
                const imageAlt = primaryImage?.alt || product.title;
                const categorySlug = product.categorySlug || "all";
                const productHref = `/frames/${categorySlug}/${product.slug}`;
                const { regularPrice, effectivePrice, hasDiscount } =
                  resolveLowestProductPrice(product);
                const outOfStock = isProductOutOfStock(product);
                const isSelected = index === activeIndex;

                return (
                  <Link
                    key={product._id}
                    href={productHref}
                    onClick={() => {
                      const term = query.trim();
                      if (term) persistRecentSearch(term);
                      closeModal();
                    }}
                    className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${
                      isSelected ? "bg-base-200" : "hover:bg-base-200/70"
                    }`}
                  >
                    <div className="relative size-14 rounded-lg overflow-hidden bg-base-200 shrink-0">
                      <Image
                        src={imageUrl}
                        alt={imageAlt}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-base-content truncate">
                        {product.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {product.category && (
                          <span className="text-xs text-base-content/60 truncate">
                            {product.category}
                          </span>
                        )}
                        {outOfStock && (
                          <span className="badge badge-xs badge-ghost text-error">
                            Out of stock
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold font-inter-tight text-brand-primary">
                        <span className="font-hind-siliguri">৳</span>
                        {effectivePrice}
                      </div>
                      {hasDiscount && (
                        <div className="text-xs font-inter-tight line-through text-base-content/50">
                          <span className="font-hind-siliguri">৳</span>
                          {regularPrice}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer: View All Results */}
        {showResults && !showLoading && products.length > 0 && (
          <div className="border-t border-base-200 px-4 py-2.5 bg-base-200/30 flex items-center justify-between">
            <span className="text-xs text-base-content/60">
              Showing {products.length} of {totalProducts} result
              {totalProducts === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              onClick={() => navigateToAllResults()}
              className="btn btn-sm btn-ghost text-brand-primary gap-1.5"
            >
              View all results
              <LuArrowRight className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* Backdrop click to close */}
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
};

export default SearchModal;
