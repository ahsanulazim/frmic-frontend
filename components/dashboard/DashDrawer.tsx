import DashNav from "./DashNav";
import DashSidebar from "./DashSidebar";

const DashDrawer = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="drawer lg:drawer-open" id="dashboard">
      <input
        id="my-drawer-4"
        type="checkbox"
        className="drawer-toggle inline"
      />
      <div className="drawer-content">
        {/* Navbar */}
        <DashNav />
        {/* Page content here */}
        <div className="p-4 bg-base-300 min-h-[calc(100dvh-64px)]">
          {children}
        </div>
      </div>
      <DashSidebar />
    </div>
  );
};

export default DashDrawer;
