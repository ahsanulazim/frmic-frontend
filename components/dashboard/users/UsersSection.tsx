"use client";

import { useEffect, useState } from "react";
import { LuPlus, LuSearch } from "react-icons/lu";
import type { CustomerType } from "@/api/users";
import UsersTable from "./UsersTable";

const UsersSection = () => {
  const [customerType, setCustomerType] = useState<CustomerType>("registered");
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" className="tabs tabs-boxed bg-base-200 p-1 w-fit">
          <button
            type="button"
            role="tab"
            className={`tab rounded-btn ${customerType === "registered" ? "tab-active font-semibold" : ""}`}
            onClick={() => setCustomerType("registered")}
          >
            Registered
          </button>
          <button
            type="button"
            role="tab"
            className={`tab rounded-btn ${customerType === "guest" ? "tab-active font-semibold" : ""}`}
            onClick={() => setCustomerType("guest")}
          >
            Guest
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-brand-primary rounded-full">
            <LuPlus /> Add Customer
          </button>
        </div>
      </div>

      <div className="md:max-w-lg w-full">
        <label htmlFor="users-search" className="input rounded-full w-full">
          <LuSearch className="opacity-50" />
          <input
            id="users-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={
              customerType === "guest"
                ? "Search guest customers by name, phone, email or company..."
                : "Search Customers by name, email or phone..."
            }
          />
        </label>
      </div>

      <UsersTable search={debouncedSearch} customerType={customerType} />
    </section>
  );
};

export default UsersSection;
