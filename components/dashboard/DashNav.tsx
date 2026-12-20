import { LuBell, LuMenu } from "react-icons/lu";
import ProfileDrop from "./ProfileDrop";
import ThemeSwitcher from "./ThemeSwitcher";

const DashNav = () => {
  return (
    <div className="navbar sticky z-30 top-0 bg-base-100 border-b border-black/10">
      <div className="flex-1">
        <label
          htmlFor="my-drawer-4"
          aria-label="open sidebar"
          className="btn btn-square btn-ghost drawer-button"
        >
          {/* Sidebar toggle icon */}
          <LuMenu className="my-1.5 inline-block size-4" />
        </label>
      </div>
      <div className="flex-none">
        <ThemeSwitcher />
        <button className="btn btn-ghost btn-circle">
          <div className="indicator">
            <LuBell className="size-5" />
            <div
              aria-label="status"
              className="status status-primary indicator-item"
            ></div>
          </div>
        </button>

        <ProfileDrop />
      </div>
    </div>
  );
};

export default DashNav;
