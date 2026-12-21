import { Suspense } from "react";
import Dock from "./Dock";
import DrawerTrigger from "./DrawerTrigger";
import Footer from "./Footer";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Drawer = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="drawer">
      <DrawerTrigger />
      <div className="drawer-content flex flex-col">
        {/* Navbar */}
        <Navbar />
        {/* Page content here */}
        {children}
        <Footer />
        <Dock />
      </div>
      <aside className="drawer-side z-40" data-theme="light">
        <label
          htmlFor="my-drawer-2"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <Suspense
          fallback={
            <div className="bg-base-100 min-h-full w-80 p-4 shadow-xl" />
          }
        >
          <Sidebar />
        </Suspense>
      </aside>
    </div>
  );
};

export default Drawer;
