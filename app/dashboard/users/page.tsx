import UsersTable from "@/components/dashboard/users/UsersTable";
import Link from "next/link";
import {
  LuLayoutDashboard,
  LuPlus,
  LuUserCheck,
  LuUsersRound,
  LuUserX,
} from "react-icons/lu";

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
      <section className="bg-base-100 p-5 rounded-box space-y-5">
        <div className="flex justify-between items-center">
          <div role="tablist" className="tabs tabs-box rounded-full">
            <a role="tab" className="tab rounded-full gap-2 tab-active">
              <LuUsersRound /> All Customers
            </a>
            <a role="tab" className="tab rounded-full gap-2">
              <LuUserCheck /> Active Customers
            </a>
            <a role="tab" className="tab rounded-full gap-2">
              <LuUserX /> Banned Customers
            </a>
          </div>
          <button className="btn btn-brand-primary rounded-full">
            <LuPlus /> Add Customer
          </button>
        </div>
        <UsersTable />
      </section>
    </main>
  );
};

export default Users;
