"use client";

import { api } from "@/axios/axios";
import { useAuth } from "@/context/AuthProvider";
import { useDrawer } from "@/context/DrawerProvider";
import type { UserData } from "@/context/UserProvider";
import { canAccessDashboard } from "@/lib/auth-role";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import Link from "next/link";
import { LuHouse, LuMenu, LuShoppingBag, LuUser } from "react-icons/lu";

const Dock = () => {
  const { drawerRef } = useDrawer();
  const { user } = useAuth();

  const { data: userData, isError: userError } = useQuery({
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

  const isAuthenticated = Boolean(user && !userError && userData);
  const avatarUrl = userData?.avatar || user?.photoURL || "";
  const accountHref = isAuthenticated
    ? canAccessDashboard(userData?.role)
      ? "/dashboard"
      : "/my-account"
    : "/login";

  return (
    <div
      className="dock sticky bottom-0 bg-brand-primary text-white lg:hidden z-20"
      data-theme="dark"
    >
      <Link href="/">
        <LuHouse className="size-[1.2em]" />
        <span className="dock-label">Home</span>
      </Link>
      <button onClick={() => drawerRef.current?.click()}>
        <LuMenu className="size-[1.2em] " />
        <span className="dock-label">Categories</span>
      </button>

      <Link href="/cart">
        <LuShoppingBag className="size-[1.2em]" />
        <span className="dock-label">Cart</span>
      </Link>

      <Link href={accountHref}>
        {isAuthenticated && avatarUrl ? (
          <img
            src={avatarUrl}
            alt={userData?.name || user?.displayName || "Account"}
            className="size-[1.4em] rounded-full object-cover ring-1 ring-white/50"
          />
        ) : (
          <LuUser className="size-[1.2em]" />
        )}
        <span className="dock-label">Account</span>
      </Link>
    </div>
  );
};

export default Dock;
