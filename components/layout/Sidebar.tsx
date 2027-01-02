"use client";

import { getAllCategories } from "@/api/categories";
import { api } from "@/axios/axios";
import AccountLogoutButton from "@/components/account/AccountLogoutButton";
import NavLink from "@/components/layout/NavLink";
import { useAuth } from "@/context/AuthProvider";
import { useDrawer } from "@/context/DrawerProvider";
import type { UserData } from "@/context/UserProvider";
import { canAccessDashboard } from "@/lib/auth-role";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import {
  LuBox,
  LuHouse,
  LuInfo,
  LuLayoutDashboard,
  LuLogIn,
  LuNewspaper,
  LuPhone,
  LuShoppingBag,
  LuUser,
  LuUserPlus,
  LuX,
} from "react-icons/lu";

const ACTIVE_LINK_CLASS = "menu-active bg-brand-primary text-white";

const Sidebar = () => {
  const pathname = usePathname();
  const { drawerRef } = useDrawer();
  const { user, loading: authLoading } = useAuth();

  const closeDrawer = useCallback(() => {
    if (drawerRef.current) {
      drawerRef.current.checked = false;
    }
  }, [drawerRef]);

  // Auto-close sidebar whenever the route changes
  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: () => getAllCategories({ activeOnly: true, includeCounts: false }),
  });

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const {
    data: userData,
    isPending: userLoading,
    isError: userError,
  } = useQuery({
    queryKey: ["currentUser", user?.uid],
    queryFn: async () => {
      const { data } = await api.get<{ user: UserData }>("/api/users/me");
      return data.user;
    },
    enabled: !!user,
    retry: (failureCount, error) =>
      isAxiosError(error) && error.response?.status === 401 && failureCount < 2,
    retryDelay: 400,
  });

  const isShopRoute = pathname === "/frames" || pathname.startsWith("/frames/");
  const displayName =
    userData?.name || user?.displayName || user?.email?.split("@")[0] || "User";
  const displayEmail = userData?.email || user?.email || "";
  const avatarUrl = userData?.avatar || user?.photoURL || "";
  const isDashboardUser = canAccessDashboard(userData?.role);

  return (
    <div className="bg-base-100 text-base-content min-h-full w-80 flex flex-col justify-between p-4 shadow-xl">
      {/* Top: Brand Header + Navigation */}
      <div>
        <div className="flex items-center justify-between pb-4 mb-2 border-b border-base-300">
          <Link
            href="/"
            onClick={closeDrawer}
            className="flex items-center gap-2 text-xl font-bold"
          >
            <Image
              src="/brand/logo.svg"
              alt="Framic Logo"
              width={28}
              height={28}
            />
            <span>Framic</span>
          </Link>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close sidebar"
            className="btn btn-ghost btn-sm btn-circle"
          >
            <LuX className="size-5" />
          </button>
        </div>

        <ul className="menu w-full p-0 gap-1">
          <li>
            <NavLink
              href="/"
              exact
              activeClassName={ACTIVE_LINK_CLASS}
              onClick={closeDrawer}
            >
              <LuHouse className="size-4" />
              Home
            </NavLink>
          </li>

          <li>
            <details open={isShopRoute}>
              <summary
                className={
                  isShopRoute ? "font-semibold text-brand-primary" : ""
                }
              >
                <LuShoppingBag className="size-4" />
                Frames
              </summary>
              <ul>
                <li>
                  <NavLink
                    href="/frames"
                    exact
                    activeClassName={ACTIVE_LINK_CLASS}
                    onClick={closeDrawer}
                  >
                    All Products
                  </NavLink>
                </li>
                {categoriesLoading ? (
                  <>
                    <li className="px-3 py-1.5">
                      <div className="skeleton h-4 w-28" />
                    </li>
                    <li className="px-3 py-1.5">
                      <div className="skeleton h-4 w-24" />
                    </li>
                  </>
                ) : (
                  sortedCategories.map((category) => (
                    <li key={category._id}>
                      <NavLink
                        href={`/frames/${category.slug}`}
                        activeClassName={ACTIVE_LINK_CLASS}
                        onClick={closeDrawer}
                      >
                        {category.name}
                      </NavLink>
                    </li>
                  ))
                )}
              </ul>
            </details>
          </li>

          <li>
            <Link href="/blog" onClick={closeDrawer}>
              <LuNewspaper className="size-4" />
              Blog
            </Link>
          </li>
          <li>
            <NavLink
              href="/contact-us"
              activeClassName={ACTIVE_LINK_CLASS}
              onClick={closeDrawer}
            >
              <LuPhone className="size-4" />
              Contact
            </NavLink>
          </li>
          <li>
            <Link href="#" onClick={closeDrawer}>
              <LuInfo className="size-4" />
              About Us
            </Link>
          </li>
        </ul>
      </div>

      {/* Bottom: Account & Auth Section */}
      <div className="border-t border-base-300 pt-4 mt-4">
        {authLoading || (!!user && userLoading) ? (
          <div className="flex items-center gap-3 p-2">
            <div className="skeleton size-10 rounded-full shrink-0" />
            <div className="flex flex-col gap-1.5 w-full">
              <div className="skeleton h-4 w-28" />
              <div className="skeleton h-3 w-40" />
            </div>
          </div>
        ) : user && !userError && userData ? (
          <div className="space-y-2">
            <div className="flex items-center gap-3 px-2 py-1.5 rounded-box bg-base-200">
              <div className="avatar placeholder">
                {avatarUrl ? (
                  <div className="w-10 rounded-full ring-2 ring-brand-primary/30">
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="bg-brand-primary text-white w-10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold uppercase">
                      {displayName.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{displayName}</p>
                {displayEmail && (
                  <p className="text-xs text-base-content/70 truncate">
                    {displayEmail}
                  </p>
                )}
              </div>
            </div>

            <ul className="menu w-full p-0 gap-1">
              {isDashboardUser ? (
                <li>
                  <NavLink
                    href="/dashboard"
                    activeClassName={ACTIVE_LINK_CLASS}
                    onClick={closeDrawer}
                  >
                    <LuLayoutDashboard className="size-4" />
                    Dashboard
                  </NavLink>
                </li>
              ) : (
                <>
                  <li>
                    <NavLink
                      href="/my-account"
                      exact
                      activeClassName={ACTIVE_LINK_CLASS}
                      onClick={closeDrawer}
                    >
                      <LuUser className="size-4" />
                      My Account
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      href="/my-account/my-orders"
                      activeClassName={ACTIVE_LINK_CLASS}
                      onClick={closeDrawer}
                    >
                      <LuBox className="size-4" />
                      My Orders
                    </NavLink>
                  </li>
                </>
              )}
              <li onClick={closeDrawer}>
                <AccountLogoutButton />
              </li>
            </ul>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              href="/login"
              onClick={closeDrawer}
              className="btn btn-brand-primary rounded-full w-full"
            >
              <LuLogIn className="size-4" />
              Login
            </Link>
            <Link
              href="/register"
              onClick={closeDrawer}
              className="btn btn-outline rounded-full w-full"
            >
              <LuUserPlus className="size-4" />
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
