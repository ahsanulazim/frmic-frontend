"use client";

import { auth } from "@/firebase/firebase.config";
import { clearServerSession } from "@/lib/auth-session";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { LuLogOut } from "react-icons/lu";
import { toast } from "sonner";

const AccountLogoutButton = () => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await clearServerSession();
      await signOut(auth);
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
      className="text-error hover:bg-error hover:text-error-content"
    >
      <LuLogOut />
      Logout
    </button>
  );
};

export default AccountLogoutButton;
