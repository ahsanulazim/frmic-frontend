"use client";
import { useDrawer } from "@/context/DrawerProvider";
import Dock from "./Dock";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Drawer = ({ children }: { children: React.ReactNode }) => {
  const { drawerRef } = useDrawer();

  return (
    <div className="drawer">
      <input
        ref={drawerRef}
        id="my-drawer-2"
        type="checkbox"
        className="drawer-toggle lg:hidden"
      />
      <div className="drawer-content flex flex-col">
        {/* Navbar */}
        <Navbar />
        {/* Page content here */}
        {children}
        <Dock />
      </div>
      <aside className="drawer-side z-40" data-theme="light">
        <label
          htmlFor="my-drawer-2"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <Sidebar />
      </aside>
    </div>
  );
};

export default Drawer;
