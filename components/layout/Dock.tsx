"use client";

import { useDrawer } from "@/context/DrawerProvider";
import { LuHouse, LuMenu, LuShoppingBag, LuUser } from "react-icons/lu";

const Dock = () => {
  const { drawerRef } = useDrawer();

  return (
    <div className="dock sticky bottom-0 bg-brand-primary lg:hidden">
      <button>
        <LuHouse className="size-[1.2em]" />
      </button>
      <button onClick={() => drawerRef.current?.click()}>
        <LuMenu className="size-[1.2em] " />
      </button>

      <button className="">
        <LuShoppingBag className="size-[1.2em]" />
      </button>

      <button>
        <LuUser className="size-[1.2em]" />
      </button>
    </div>
  );
};

export default Dock;
