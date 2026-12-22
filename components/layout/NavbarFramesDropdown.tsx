"use client";

import { getAllCategories } from "@/api/categories";
import NavLink from "@/components/layout/NavLink";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";

const ACTIVE_LINK_CLASS = "menu-active bg-brand-primary text-white";

export const instant = false;

const NavbarFramesDropdown = () => {
  const pathname = usePathname();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: () => getAllCategories({ activeOnly: true, includeCounts: false }),
  });

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const closeDropdown = () => {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  };

  useEffect(() => {
    closeDropdown();
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        detailsRef.current?.open &&
        !detailsRef.current.contains(event.target as Node)
      ) {
        detailsRef.current.open = false;
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && detailsRef.current?.open) {
        detailsRef.current.open = false;
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isShopRoute = pathname === "/shop" || pathname.startsWith("/shop/");

  return (
    <li>
      <details ref={detailsRef}>
        <summary
          className={isShopRoute ? "font-semibold text-brand-primary" : ""}
        >
          Frames
        </summary>
        <ul className="bg-base-100 rounded-t-none p-2 w-52 shadow-md z-40">
          <li>
            <NavLink
              href="/shop"
              exact
              activeClassName={ACTIVE_LINK_CLASS}
              onClick={closeDropdown}
            >
              All Frames
            </NavLink>
          </li>
          {isLoading ? (
            <>
              <li className="px-3 py-1.5">
                <div className="skeleton h-4 w-28" />
              </li>
              <li className="px-3 py-1.5">
                <div className="skeleton h-4 w-24" />
              </li>
              <li className="px-3 py-1.5">
                <div className="skeleton h-4 w-32" />
              </li>
            </>
          ) : (
            sortedCategories.map((category) => (
              <li key={category._id}>
                <NavLink
                  href={`/shop/${category.slug}`}
                  activeClassName={ACTIVE_LINK_CLASS}
                  onClick={closeDropdown}
                >
                  {category.name}
                </NavLink>
              </li>
            ))
          )}
        </ul>
      </details>
    </li>
  );
};

export default NavbarFramesDropdown;
