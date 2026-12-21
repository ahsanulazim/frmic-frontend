"use client";

import { useEffect, useState } from "react";
import { LuPlus, LuSearch } from "react-icons/lu";
import Link from "next/link";
import type { ProductStatus } from "@/api/products";
import ProductsTable from "./ProductsTable";

const ProductsSection = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <section className="bg-base-100 p-5 rounded-box space-y-5">
      <div className="flex justify-between items-start md:items-center max-md:flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:max-w-2xl">
          <label
            htmlFor="products-search"
            className="input rounded-full w-full"
          >
            <LuSearch className="opacity-50" />
            <input
              id="products-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products by title, SKU, category or tag..."
            />
          </label>
          <select
            aria-label="Filter products by status"
            className="select rounded-full sm:w-44 shrink-0"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as ProductStatus | "")
            }
          >
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/dashboard/products/add-product">
            <button
              type="button"
              className="btn btn-brand-primary rounded-full"
            >
              <LuPlus /> Add Product
            </button>
          </Link>
        </div>
      </div>
      <ProductsTable search={debouncedSearch} status={statusFilter} />
    </section>
  );
};

export default ProductsSection;
