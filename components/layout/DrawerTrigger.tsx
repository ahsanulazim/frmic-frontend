"use client";

import { useDrawer } from "@/context/DrawerProvider";

const DrawerTrigger = () => {
  const { drawerRef } = useDrawer();

  return (
    <input
      ref={drawerRef}
      id="my-drawer-2"
      type="checkbox"
      className="drawer-toggle lg:hidden"
    />
  );
};

export default DrawerTrigger;
