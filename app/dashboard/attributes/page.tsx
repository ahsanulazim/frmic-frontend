import Link from "next/link";
import { LuArrowLeft, LuLayoutDashboard } from "react-icons/lu";
import AttributesManager from "@/components/dashboard/products/AttributesManager";

const AttributesPage = () => {
  return (
    <main className="space-y-6">
      <section className="">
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

                <li>Attributes</li>
              </ul>
            </div>
            <h1 className="text-3xl font-bold"> Product Attributes</h1>
            <p className="text-xs opacity-70">
              All Attributes data, add new, edit, delete and many more
            </p>
          </div>
        </header>
      </section>

      <AttributesManager />
    </main>
  );
};

export default AttributesPage;
