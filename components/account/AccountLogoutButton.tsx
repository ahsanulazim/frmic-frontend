"use client";

import { auth } from "@/firebase/firebase.config";
import { clearServerSession } from "@/lib/auth-session";
import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { LuLogOut } from "react-icons/lu";
import { toast } from "sonner";

const AccountLogoutButton = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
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

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-error hover:bg-error hover:text-error-content transition-colors cursor-pointer"
    >
      <LuLogOut className="size-4 shrink-0" />
      <span>Logout</span>
    </button>
  );
};

export default AccountLogoutButton;
