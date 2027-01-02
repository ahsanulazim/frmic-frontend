import NavLink from "@/components/layout/NavLink";
import { UserProvider } from "@/context/UserProvider";
import { canAccessDashboard } from "@/lib/auth-role";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { requireServerUser } from "@/lib/server-auth";
import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LuBox, LuKey, LuLogOut, LuMapPin, LuUser } from "react-icons/lu";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "My Account",
    template: "%s | My Account | Framic",
  },
  robots: NOINDEX_ROBOTS,
};

const sidebarLinkClass =
  "flex items-center gap-3 w-full rounded-xl border border-base-200 bg-base-100 px-4 py-3 text-sm font-medium text-base-content transition-colors hover:bg-base-200/70";

const layout = async ({ children }: { children: React.ReactNode }) => {
  const user = await requireServerUser();

  if (!user.emailVerified) {
    redirect("/verify-email");
  }

  if (canAccessDashboard(user.role)) {
    redirect("/dashboard");
  }

  return (
    <UserProvider initialUser={user}>
      <div className="min-h-screen bg-base-300" data-theme="light">
        <section className=" bg-[#faf7f5] border-b border-base-200">
          <div className="max-w-360 mx-auto px-5 pt-28 pb-10 text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">My Account</h1>
            <nav
              aria-label="Breadcrumb"
              className="text-xs sm:text-sm text-base-content/65 flex items-center justify-center gap-1.5"
            >
              <Link
                href="/"
                className="hover:text-brand-primary transition-colors"
              >
                Home
              </Link>
              <span>/</span>
              <span className="text-base-content font-medium">My Account</span>
            </nav>
          </div>
        </section>

        <section>
          <div className="max-w-360 mx-auto px-5 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <aside className="lg:col-span-3">
              <ul className="space-y-2.5">
                <li>
                  <NavLink
                    href="/my-account"
                    className={sidebarLinkClass}
                    activeClassName="bg-brand-primary! text-white! border-brand-primary!"
                    exact
                  >
                    <LuUser className="size-4 shrink-0" />
                    <span>Personal Information</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    href="/my-account/my-orders"
                    className={sidebarLinkClass}
                    activeClassName="bg-brand-primary! text-white! border-brand-primary!"
                  >
                    <LuBox className="size-4 shrink-0" />
                    <span>My Orders</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    href="/my-account/manage-address"
                    className={sidebarLinkClass}
                    activeClassName="bg-brand-primary! text-white! border-brand-primary!"
                  >
                    <LuMapPin className="size-4 shrink-0" />
                    <span>Manage Address</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    href="/my-account/password-manager"
                    className={sidebarLinkClass}
                    activeClassName="bg-brand-primary! text-white! border-brand-primary!"
                  >
                    <LuKey className="size-4 shrink-0" />
                    <span>Password Manager</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    href="/my-account/logout"
                    className={sidebarLinkClass}
                    activeClassName="bg-brand-primary! text-white! border-brand-primary!"
                  >
                    <LuLogOut className="size-4 shrink-0" />
                    <span>Logout</span>
                  </NavLink>
                </li>
              </ul>
            </aside>
            <main className="lg:col-span-9">{children}</main>
          </div>
        </section>
      </div>
    </UserProvider>
  );
};

export default layout;
