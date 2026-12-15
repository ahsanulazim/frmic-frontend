import Dock from "./Dock";
import DrawerTrigger from "./DrawerTrigger";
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
