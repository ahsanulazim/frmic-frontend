"use client";

import { api } from "@/axios/axios";
import { useAuth } from "@/context/AuthProvider";
import type { UserData } from "@/context/UserProvider";
import { getDefaultRouteForRole } from "@/lib/auth-role";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;

    let cancelled = false;
    api
      .get<{ user: UserData }>("/api/users/me")
      .then(({ data }) => {
        if (!cancelled && data.user?.role) {
          router.replace(getDefaultRouteForRole(data.user.role));
        }
      })
      .catch(() => {
        // No valid backend session/user yet (e.g., mid-registration); let form handle redirect.
      });

    return () => {
      cancelled = true;
    };
  }, [user, loading, router]);

  if (loading) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center"
        data-theme="light"
      >
        <span className="loading loading-spinner"></span>
      </div>
    );
  }

  return (
    <main
      className="min-h-dvh bg-[url(/images/auth-image.webp)] bg-cover flex items-center justify-center"
      data-theme="light"
    >
      <section className="w-full px-5">{children}</section>
    </main>
  );
};

export default GuestRoute;
