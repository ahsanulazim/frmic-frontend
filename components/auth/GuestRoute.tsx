"use client";

import { useAuth } from "@/context/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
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

  if (user) {
    return null;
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
