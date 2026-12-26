import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";
import ShippingRatesManager from "@/components/dashboard/shipping/ShippingRatesManager";

export const metadata = {
  title: "Shipping Rates",
};

const ShippingPage = () => {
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
                <li>Shipping Rates</li>
              </ul>
            </div>
            <h1 className="text-3xl font-bold">Shipping Rates</h1>
            <p className="text-xs opacity-70">
              Manage district-based shipping zones, weight surcharges, and
              default fallback rates
            </p>
          </div>
        </header>
      </section>

      <ShippingRatesManager />
    </main>
  );
};

export default ShippingPage;
