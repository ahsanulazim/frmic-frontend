import StatCard from "@/components/dashboard/users/StatCard";
import UsersSection from "@/components/dashboard/users/UsersSection";
import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";

export const instant = false;

const Users = () => {
  return (
    <main className="space-y-5">
      <header>
        <div>
          {/* Breadcrumbs */}
          <div className="breadcrumbs text-sm">
            <ul>
              <li>
                <Link href="/dashboard">
                  <LuLayoutDashboard />
                </Link>
              </li>

              <li>Customers</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Customers</h1>
          <p className="text-xs opacity-70">All Registered Users/Customers</p>
        </div>
      </header>
      <section className="grid min-[400px]:grid-cols-2 md:grid-cols-4 items-center gap-5">
        <StatCard />
        <StatCard />
        <StatCard />
        <StatCard />
      </section>
      <UsersSection />
    </main>
  );
};

export default Users;
