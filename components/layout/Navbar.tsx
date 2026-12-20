import Image from "next/image";
import Link from "next/link";
import { LuChevronRight, LuSearch, LuShoppingBag } from "react-icons/lu";
import CartDrawer from "./CartDrawer";

const Navbar = () => {
  return (
    <header
      className="bg-transparent fixed top-5 w-full px-5 z-30"
      data-theme="light"
    >
      <nav className="navbar bg-base-100 rounded-box px-5 shadow-md">
        <div className="navbar-start">
          <div className="flex-none lg:hidden">
            <label
              htmlFor="my-drawer-2"
              aria-label="open sidebar"
              className="btn btn-square btn-ghost drawer-button"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                className="inline-block h-6 w-6 stroke-brand-primary"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </label>
          </div>
          <Link href="/" className="text-xl font-bold">
            <span
              title="Frmic by Jonaki Studio"
              className="flex items-center gap-1"
            >
              <Image
                src="/brand/logo.svg"
                alt="Frmic Logo"
                width={30}
                height={30}
              />
              Frmic
            </span>
          </Link>
        </div>
        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal px-1">
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/shop">Shop</Link>
            </li>
            <li>
              <Link href="#">Blog</Link>
            </li>
            <li>
              <Link href="#">Contact</Link>
            </li>
            <li>
              <Link href="#">About Us</Link>
            </li>
          </ul>
        </div>
        <div className="navbar-end">
          <div className="drawer-end">
            <input id="my-drawer-1" type="checkbox" className="drawer-toggle" />
            <div className="drawer-content">
              {/* Page content here */}
              <label
                htmlFor="my-drawer-1"
                className="btn btn-ghost btn-circle btn-outline"
              >
                <LuShoppingBag className="size-5" />
              </label>
            </div>
            <CartDrawer />
          </div>

          <button className="btn btn-ghost btn-circle btn-outline">
            <LuSearch className="size-5" />
          </button>
          <Link href="/login" className="max-sm:hidden">
            <button className="btn btn-brand-primary rounded-full">
              Account <LuChevronRight />
            </button>
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
