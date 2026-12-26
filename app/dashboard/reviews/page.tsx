import ReviewsSection from "@/components/dashboard/reviews/ReviewsSection";
import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";

export const instant = false;

const DashboardReviewsPage = () => {
  return (
    <main className="space-y-5">
      <header>
        <div>
          <div className="breadcrumbs text-sm">
            <ul>
              <li>
                <Link href="/dashboard">
                  <LuLayoutDashboard />
                </Link>
              </li>
              <li>Reviews</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Reviews</h1>
          <p className="text-xs opacity-70">
            Moderate customer product reviews before publishing them to the
            storefront
          </p>
        </div>
      </header>

      <ReviewsSection />
    </main>
  );
};

export default DashboardReviewsPage;
