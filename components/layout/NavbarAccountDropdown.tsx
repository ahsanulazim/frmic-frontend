"use client";

import { api } from "@/axios/axios";
import { useAuth } from "@/context/AuthProvider";
import type { UserData } from "@/context/UserProvider";
import { auth } from "@/firebase/firebase.config";
import { canAccessDashboard } from "@/lib/auth-role";
import { clearServerSession } from "@/lib/auth-session";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { signOut } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuBox,
  LuChevronRight,
  LuLayoutDashboard,
  LuLogOut,
  LuUser,
} from "react-icons/lu";
import { toast } from "sonner";

const NavbarAccountDropdown = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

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

  const closeDropdown = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleLogout = async () => {
    closeDropdown();
    try {
      await clearServerSession();
      await signOut(auth);
      queryClient.removeQueries({ queryKey: ["currentUser"] });
      router.replace("/login");
      router.refresh();
      toast.warning("Logged Out!");
    } catch {
      toast.error("Cannot Logout!");
    }
  };

  if (authLoading || (!!user && userLoading)) {
    return <div className="skeleton size-10 rounded-full max-sm:hidden" />;
  }

  if (!user || userError || !userData) {
    return (
      <Link href="/login" className="max-sm:hidden">
        <button className="btn btn-brand-primary rounded-full">
          Account <LuChevronRight />
        </button>
      </Link>
    );
  }

  const displayName =
    userData?.name || user.displayName || user.email?.split("@")[0] || "User";
  const displayEmail = userData?.email || user.email || "";
  const avatarUrl = userData?.avatar || user.photoURL || "";
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || "U";
  const isDashboardUser = canAccessDashboard(userData?.role);

  return (
    <div className="dropdown dropdown-end max-sm:hidden">
      <div
        tabIndex={0}
        role="button"
        aria-label="Account menu"
        className="btn btn-ghost btn-circle avatar placeholder"
      >
        {avatarUrl ? (
          <div className="w-10 rounded-full ring-2 ring-brand-primary/30">
            <img src={avatarUrl} alt={displayName} className="object-cover" />
          </div>
        ) : (
          <div className="bg-brand-primary text-white w-10 rounded-full flex items-center justify-center">
            <span className="text-sm font-semibold">{avatarInitial}</span>
          </div>
        )}
      </div>

      <ul
        tabIndex={-1}
        className="menu dropdown-content bg-base-100 rounded-box z-40 mt-3 w-56 p-2 shadow-lg border border-base-200"
      >
        <li className="menu-title px-3 py-2">
          <p className="font-semibold text-sm text-base-content truncate">
            {displayName}
          </p>
          {displayEmail && (
            <p className="text-xs font-normal text-base-content/70 truncate">
              {displayEmail}
            </p>
          )}
        </li>

        <div className="divider my-0" />

        {isDashboardUser ? (
          <li>
            <Link href="/dashboard" onClick={closeDropdown}>
              <LuLayoutDashboard className="size-4" />
              Dashboard
            </Link>
          </li>
        ) : (
          <>
            <li>
              <Link href="/my-account" onClick={closeDropdown}>
                <LuUser className="size-4" />
                My Account
              </Link>
            </li>
            <li>
              <Link href="/my-account/my-orders" onClick={closeDropdown}>
                <LuBox className="size-4" />
                My Orders
              </Link>
            </li>
          </>
        )}

        <li>
          <button
            type="button"
            onClick={handleLogout}
            className="text-error hover:bg-error hover:text-error-content"
          >
            <LuLogOut className="size-4" />
            Logout
          </button>
        </li>
      </ul>
    </div>
  );
};

export default NavbarAccountDropdown;
