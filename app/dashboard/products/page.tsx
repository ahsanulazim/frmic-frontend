import ProductsSection from "@/components/dashboard/products/ProductsSection";
import StatCard from "@/components/dashboard/users/StatCard";
import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";

const page = () => {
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

              <li>Products</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-xs opacity-70">
            All products data, edit, delete and many more
          </p>
        </div>
      </header>
      <section className="grid min-[400px]:grid-cols-2 md:grid-cols-4 items-center gap-5">
        <StatCard />
        <StatCard />
        <StatCard />
        <StatCard />
      </section>
      <ProductsSection />
    </main>
  );
};

export default page;
