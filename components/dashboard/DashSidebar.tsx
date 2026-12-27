import {
  LuBox,
  LuFileBox,
  LuFileText,
  LuFolderTree,
  LuLayoutDashboard,
  LuMapPin,
  LuMessageSquareQuote,
  LuNotebookText,
  LuPalette,
  LuSettings2,
  LuTruck,
  LuUser,
} from "react-icons/lu";
import DashBrand from "./DashBrand";
import NavLink from "../layout/NavLink";

const ACTIVE_LINK_CLASS = "menu-active bg-brand-primary text-white";

const DashSidebar = () => {
  return (
    <aside className="drawer-side z-40 is-drawer-close:overflow-visible">
      <label
        htmlFor="my-drawer-4"
        aria-label="close sidebar"
        className="drawer-overlay"
      ></label>
      <div className="flex min-h-full flex-col items-start bg-base-200 is-drawer-close:w-14 is-drawer-open:w-64">
        <DashBrand />
        {/* Sidebar content here */}
        <ul className="menu w-full grow">
          {/* List item */}
          <li>
            <h2 className="menu-title text-[10px] uppercase tracking-wider is-drawer-close:hidden">
              Overview
            </h2>
            <ul className="before:hidden ms-0 ps-0">
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard"
                  exact
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Dashboard"
                >
                  {/* Home icon */}
                  <LuLayoutDashboard className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Dashboard</span>
                </NavLink>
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
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/orders"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Orders"
                >
                  {/* Home icon */}
                  <LuFileBox className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Orders</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/courier"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Courier"
                >
                  <LuTruck className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Courier</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/shipping"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Shipping Rates"
                >
                  <LuMapPin className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Shipping Rates</span>
                </NavLink>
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
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/products"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Products"
                >
                  {/* Settings icon */}
                  <LuBox className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Products</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/attributes"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Attributes"
                >
                  <LuPalette className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Attributes</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/categories"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Categories"
                >
                  {/* Settings icon */}
                  <LuNotebookText className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Categories</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/reviews"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Reviews"
                >
                  <LuMessageSquareQuote className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Reviews</span>
                </NavLink>
              </li>
            </ul>
          </li>
          {/* List item */}
          <li>
            <h2 className="menu-title text-[10px] uppercase tracking-wider is-drawer-close:hidden">
              Content
            </h2>
            <ul className="before:hidden ms-0 ps-0">
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/blogs"
                  exact
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Blogs"
                >
                  <LuFileText className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Blogs</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/blogs/categories"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Blog Categories"
                >
                  <LuFolderTree className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Blog Categories</span>
                </NavLink>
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
                <NavLink
                  activeClassName={ACTIVE_LINK_CLASS}
                  href="/dashboard/users"
                  className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                  data-tip="Users"
                >
                  {/* Settings icon */}
                  <LuUser className="my-1.5 inline-block size-4" />
                  <span className="is-drawer-close:hidden">Users</span>
                </NavLink>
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
    </aside>
  );
};

export default DashSidebar;
