import StatCard from "@/components/dashboard/users/StatCard";
import UsersTable from "@/components/dashboard/users/UsersTable";
import Link from "next/link";
import {
  LuLayoutDashboard,
  LuPlus,
  LuSearch,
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
      <section className="grid min-[400px]:grid-cols-2 md:grid-cols-4 items-center gap-5">
        <StatCard />
        <StatCard />
        <StatCard />
        <StatCard />
      </section>
      <section className="bg-base-100 p-5 rounded-box space-y-5">
        <div className="flex justify-between items-start md:items-center max-md:flex-col gap-5">
          <div className="md:max-w-lg w-full">
            <label htmlFor="" className="input rounded-full  w-full">
              <LuSearch className="opacity-50" />
              <input
                type="search"
                name=""
                id=""
                placeholder="Search Customers..."
              />
            </label>
          </div>
          <div className="flex items-center gap-2">
            <select defaultValue="" className="select rounded-full">
              <option value="" disabled={true}>
                Filters
              </option>
              <option>All Customers</option>
              <option>Active Customers</option>
              <option>Banned Customers</option>
            </select>
            <button className="btn btn-brand-primary rounded-full">
              <LuPlus /> Add Customer
            </button>
          </div>
        </div>
        <UsersTable />
      </section>
    </main>
  );
};

export default Users;
