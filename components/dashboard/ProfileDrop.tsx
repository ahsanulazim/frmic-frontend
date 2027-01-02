"use client";

import { useUser } from "@/context/UserProvider";
import { auth } from "@/firebase/firebase.config";
import { clearServerSession } from "@/lib/auth-session";
import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuChevronDown,
  LuHouse,
  LuLogOut,
  LuSettings2,
  LuUser,
} from "react-icons/lu";
import { toast } from "sonner";

const ProfileDrop = () => {
  const { user } = useUser();
  const router = useRouter();
  const queryClient = useQueryClient();

  const avatarUrl = user.avatar || "";
  const avatarInitial = (user.name?.trim().charAt(0) || "U").toUpperCase();

  const handleLogout: () => void = async () => {
    try {
      await clearServerSession();
      await signOut(auth);
      queryClient.removeQueries({ queryKey: ["currentUser"] });
      router.replace("/");
      router.refresh();
      toast.warning("Logged Out!");
    } catch (error: any) {
      console.error(error.message);
      toast.error("Cannot Logout!");
    }
  };

  return (
    <div className="dropdown dropdown-end">
      <div tabIndex={0} role="button" className="btn p-1 rounded-full">
        <div className="avatar placeholder">
          {avatarUrl ? (
            <div className="w-8 rounded-full">
              <img
                alt={user.name || "Profile avatar"}
                src={avatarUrl}
                className="object-cover"
              />
            </div>
          ) : (
            <div className="bg-brand-primary text-white w-8 rounded-full flex items-center justify-center">
              <span className="text-xs font-semibold">{avatarInitial}</span>
            </div>
          )}
        </div>
        <div className="text-left max-w-30">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="opacity-70 text-xs truncate">{user.email}</p>
        </div>
        <LuChevronDown />
      </div>
      <ul
        tabIndex={-1}
        className="menu dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow-lg"
      >
        <li>
          <Link href="/" target="_blank">
            <LuHouse />
            Visit Storefront
          </Link>
        </li>
        <li>
          <a>
            <LuUser />
            Profile
          </a>
        </li>
        <li>
          <a>
            <LuSettings2 />
            Settings
          </a>
        </li>
        <li>
          <button
            onClick={handleLogout}
            className="text-error hover:bg-error hover:text-error-content"
          >
            <LuLogOut />
            Logout
          </button>
        </li>
      </ul>
    </div>
  );
};

export default ProfileDrop;
