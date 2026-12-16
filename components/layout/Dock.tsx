"use client";

import { useDrawer } from "@/context/DrawerProvider";
import Link from "next/link";
import { LuHouse, LuMenu, LuShoppingBag, LuUser } from "react-icons/lu";

const Dock = () => {
  const { drawerRef } = useDrawer();

  return (
    <div className="dock sticky bottom-0 bg-brand-primary lg:hidden z-20">
      <Link href="/">
        <LuHouse className="size-[1.2em]" />
      </Link>
      <button onClick={() => drawerRef.current?.click()}>
        <LuMenu className="size-[1.2em] " />
      </button>

      <Link href="/cart">
        <LuShoppingBag className="size-[1.2em]" />
      </Link>

      <Link href="/login">
        <LuUser className="size-[1.2em]" />
      </Link>
    </div>
  );
};

export default Dock;
