"use client";

import { useEffect, useState } from "react";
import { LuPlus, LuSearch } from "react-icons/lu";
import ProductsTable from "./ProductsTable";
import Link from "next/link";

const ProductsSection = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <section className="bg-base-100 p-5 rounded-box space-y-5">
      <div className="flex justify-between items-start md:items-center max-md:flex-col gap-5">
        <div className="md:max-w-lg w-full">
          <label htmlFor="users-search" className="input rounded-full w-full">
            <LuSearch className="opacity-50" />
            <input
              id="users-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search Customers by name, email or phone..."
            />
          </label>
        </div>
        <div className="flex items-center gap-2">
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
      <ProductsTable search={debouncedSearch} />
    </section>
  );
};

export default ProductsSection;
