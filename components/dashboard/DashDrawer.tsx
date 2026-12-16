import Link from "next/link";
import DashNav from "./DashNav";
import Image from "next/image";
import {
  LuBox,
  LuFileBox,
  LuLayoutDashboard,
  LuNotebookText,
  LuSettings2,
  LuUser,
} from "react-icons/lu";

const DashDrawer = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="drawer lg:drawer-open">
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

      <div className="drawer-side is-drawer-close:overflow-visible">
        <label
          htmlFor="my-drawer-4"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <div className="flex min-h-full flex-col items-start bg-base-200 is-drawer-close:w-14 is-drawer-open:w-64">
          <Link
            href="/dashboard"
            title="Dashboard"
            className="flex gap-2 items-center is-drawer-close:justify-center px-4 h-16 border-b border-base-100 w-full"
          >
            <Image
              src="/brand/logo-light.svg"
              alt="Frmic Logo"
              width={35}
              height={35}
            />
            <div className="is-drawer-close:hidden leading-tight">
              <p className="font-bold text-sm">Frmic</p>
              <p className="text-[10px] opacity-60">by Jonaki Digital Studio</p>
            </div>
          </Link>
          {/* Sidebar content here */}
          <ul className="menu w-full grow">
            {/* List item */}
            <li>
              <h2 className="menu-title text-[10px] uppercase tracking-wider is-drawer-close:hidden">
                Overview
              </h2>
              <ul className="before:hidden ms-0 ps-0">
                <li>
                  <Link
                    href="/dashboard"
                    className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                    data-tip="Dashboard"
                  >
                    {/* Home icon */}
                    <LuLayoutDashboard className="my-1.5 inline-block size-4" />
                    <span className="is-drawer-close:hidden">Dashboard</span>
                  </Link>
                </li>
              </ul>
            </li>

            {/* List item */}
            <li>
              <h2 className="menu-title text-[10px] uppercase tracking-wider is-drawer-close:hidden">
                Sales
              </h2>
              <ul className="before:hidden ms-0 ps-0">
                <li>
                  <Link
                    href="/dashboard/orders"
                    className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                    data-tip="Orders"
                  >
                    {/* Home icon */}
                    <LuFileBox className="my-1.5 inline-block size-4" />
                    <span className="is-drawer-close:hidden">Orders</span>
                  </Link>
                </li>
              </ul>
            </li>

            {/* List item */}
            <li>
              <h2 className="menu-title text-[10px] uppercase tracking-wider is-drawer-close:hidden">
                Catalog
              </h2>
              <ul className="before:hidden ms-0 ps-0">
                <li>
                  <Link
                    href="/dashboard/products"
                    className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                    data-tip="Products"
                  >
                    {/* Settings icon */}
                    <LuBox className="my-1.5 inline-block size-4" />
                    <span className="is-drawer-close:hidden">Products</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/categories"
                    className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                    data-tip="Categories"
                  >
                    {/* Settings icon */}
                    <LuNotebookText className="my-1.5 inline-block size-4" />
                    <span className="is-drawer-close:hidden">Categories</span>
                  </Link>
                </li>
              </ul>
            </li>
            {/* List item */}
            <li>
              <h2 className="menu-title text-[10px] uppercase tracking-wider is-drawer-close:hidden">
                Management
              </h2>
              <ul className="before:hidden ms-0 ps-0">
                <li>
                  <Link
                    href="/dashboard/users"
                    className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                    data-tip="Users"
                  >
                    {/* Settings icon */}
                    <LuUser className="my-1.5 inline-block size-4" />
                    <span className="is-drawer-close:hidden">Users</span>
                  </Link>
                </li>
                <li>
                  <button
                    className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                    data-tip="Settings"
                  >
                    {/* Settings icon */}
                    <LuSettings2 className="my-1.5 inline-block size-4" />
                    <span className="is-drawer-close:hidden">Settings</span>
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DashDrawer;
