"use client";

import { useState } from "react";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { auth } from "@/firebase/firebase.config";
import { clearServerSession } from "@/lib/auth-session";

const LogoutPage = () => {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await clearServerSession();
      await signOut(auth);
      router.replace("/login");
      router.refresh();
      toast.warning("Logged Out!");
    } catch {
      toast.error("Cannot Logout!");
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="text-xl font-bold text-base-content">Logout</h2>
        <p className="text-sm text-base-content/70">
          Are you sure you want to log out?
        </p>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="btn btn-brand-primary rounded-full px-7 font-medium"
      >
        {isLoggingOut ? "Logging out..." : "Yes, Logout"}
      </button>
    </div>
  );
};

export default LogoutPage;
