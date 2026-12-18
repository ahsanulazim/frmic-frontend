import NavLink from "@/components/layout/NavLink";
import Link from "next/link";
import {
  LuBox,
  LuCreditCard,
  LuKey,
  LuLogOut,
  LuMapPin,
  LuUser,
} from "react-icons/lu";

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="" data-theme="light">
      <section className="bg-base-300">
        <div className="max-w-360 mx-auto px-5 pt-30 pb-10">
          <h1 className="text-3xl font-bold text-center">Customer Dashboard</h1>
        </div>
      </section>
      <section>
        <div className="max-w-360 mx-auto p-5 grid grid-cols-8 gap-5">
          <aside className="col-span-2">
            <ul className="menu bg-base-300 rounded-box w-full">
              <li>
                <NavLink
                  href="/my-account"
                  activeClassName="menu-active bg-brand-primary text-white"
                  exact
                >
                  <LuUser /> Personal Information
                </NavLink>
              </li>
              <li>
                <NavLink
                  activeClassName="menu-active bg-brand-primary text-white"
                  href="/my-account/my-orders"
                >
                  <LuBox /> My Orders
                </NavLink>
              </li>
              <li>
                <a>
                  <LuMapPin /> Manage Address
                </a>
              </li>
              <li>
                <a>
                  <LuCreditCard /> Payment Method
                </a>
              </li>
              <li>
                <a>
                  <LuKey /> Password Manager
                </a>
              </li>
              <li>
                <a>
                  <LuLogOut />
                  Logout
                </a>
              </li>
            </ul>
          </aside>
          <main className="grid-cols-6">{children}</main>
        </div>
      </section>
    </div>
  );
};

export default layout;
