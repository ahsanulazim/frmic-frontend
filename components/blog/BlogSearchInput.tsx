"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LuSearch, LuX } from "react-icons/lu";

interface BlogSearchInputProps {
  searchQuery?: string;
}

const BlogSearchInput = ({ searchQuery = "" }: BlogSearchInputProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchQuery);

  useEffect(() => {
    setValue(searchQuery);
  }, [searchQuery]);

  const navigateWithSearch = (query: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (query) {
      params.set("search", query);
    } else {
      params.delete("search");
    }
    params.delete("page");
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === searchQuery) return;

    const timer = setTimeout(() => {
      navigateWithSearch(trimmed);
    }, 350);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, searchQuery]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed !== searchQuery) {
      navigateWithSearch(trimmed);
    }
  };

  const handleClear = () => {
    setValue("");
    if (searchQuery) {
      navigateWithSearch("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <input
        type="text"
        name="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search"
        aria-label="Search blogs"
        className="input input-bordered input-sm w-full pr-9 rounded-lg bg-base-100"
      />
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/60 hover:text-brand-primary cursor-pointer"
        >
          <LuX className="size-4" />
        </button>
      ) : (
        <button
          type="submit"
          aria-label="Search blogs"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/60 hover:text-brand-primary"
        >
          <LuSearch className="size-4" />
        </button>
      )}
    </form>
  );
};

export default BlogSearchInput;
