import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";
import CategoriesManager from "@/components/dashboard/products/CategoriesManager";

const CategoriesPage = () => {
  return (
    <main className="space-y-6">
      <section>
        <header>
          <div>
            <div className="breadcrumbs text-sm">
              <ul>
                <li>
                  <Link href="/dashboard">
                    <LuLayoutDashboard />
                  </Link>
                </li>
                <li>Categories</li>
              </ul>
            </div>
            <h1 className="text-3xl font-bold">Product Categories</h1>
            <p className="text-xs opacity-70">
              Create, organize, and manage product categories and subcategories
            </p>
          </div>
        </header>
      </section>

      <CategoriesManager />
    </main>
  );
};

export default CategoriesPage;
