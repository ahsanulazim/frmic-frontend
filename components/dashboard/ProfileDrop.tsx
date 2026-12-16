"use client";

import { auth } from "@/firebase/firebase.config";
import { signOut } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuHouse, LuLogOut, LuSettings2, LuUser } from "react-icons/lu";
import { toast } from "sonner";

const ProfileDrop = () => {
  const router = useRouter();

  const handleLogout: () => void = async () => {
    try {
      await signOut(auth);
      router.replace("/");
      toast.warning("Logged Out!");
    } catch (error: any) {
      console.error(error.message);
      toast.error("Cannot Logout!");
    }
  };

  return (
    <ul
      tabIndex={-1}
      className="menu dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow-lg"
    >
      <li>
        <Link href="/">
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
  );
};

export default ProfileDrop;
