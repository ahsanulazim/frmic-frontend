import OrdersSection from "@/components/dashboard/orders/OrdersSection";
import StatCard from "@/components/dashboard/users/StatCard";
import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";

export const instant = false;

const Orders = () => {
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

              <li>Orders</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-xs opacity-70">
            Manage customer orders, track fulfillment and update statuses
          </p>
        </div>
      </header>
      <section className="grid min-[400px]:grid-cols-2 md:grid-cols-4 items-center gap-5">
        <StatCard />
        <StatCard />
        <StatCard />
        <StatCard />
      </section>
      <OrdersSection />
    </main>
  );
};

export default Orders;
