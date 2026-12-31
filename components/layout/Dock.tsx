"use client";

import { useDrawer } from "@/context/DrawerProvider";
import Link from "next/link";
import { LuHouse, LuMenu, LuShoppingBag, LuUser } from "react-icons/lu";

const Dock = () => {
  const { drawerRef } = useDrawer();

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

      <Link href="/login">
        <LuUser className="size-[1.2em]" />
        <span className="dock-label">Account</span>
      </Link>
    </div>
  );
};

export default Dock;
