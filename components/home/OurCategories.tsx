import { getPublicCategories } from "@/api/categories";
import { Suspense } from "react";
import OurCategoriesCarousel from "./OurCategoriesCarousel";

const OurCategoriesSkeleton = () => (
  <div className="max-w-360 mx-auto px-5 py-10 sm:py-14">
    <div className="text-center">
      <p className="text-[10px] sm:text-sm opacity-70 text-balance">
        Our Categories
      </p>
      <h2
        id="our-categories-heading"
        className="text-xl sm:text-3xl font-bold mt-1"
      >
        Shop By <span className="text-brand-primary">Category</span>
      </h2>
    </div>
    <div className="flex gap-5 sm:gap-7 lg:gap-8 overflow-hidden mt-8 sm:mt-10">
      {Array.from({ length: 7 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col items-center shrink-0 w-36 sm:w-44 md:w-48 lg:w-56"
        >
          <div className="skeleton w-full aspect-square rounded-full" />
          <div className="skeleton h-4 w-24 mt-3 sm:mt-4 rounded" />
        </div>
      ))}
    </div>
  </div>
);

const OurCategoriesContent = async () => {
  const categories = await getPublicCategories({
    activeOnly: true,
    includeCounts: false,
  });

  if (categories.length === 0) {
    return null;
  }

  const sortedCategories = [...categories].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  return (
    <div className="max-w-360 mx-auto px-5 py-10 sm:py-14">
      <div className="text-center">
        <p className="text-[10px] sm:text-sm opacity-70 text-balance">
          Our Categories
        </p>
        <h2
          id="our-categories-heading"
          className="text-xl sm:text-3xl font-bold mt-1"
        >
          Shop By <span className="text-brand-primary">Category</span>
        </h2>
      </div>

      <OurCategoriesCarousel categories={sortedCategories} />
    </div>
  );
};

const OurCategories = () => {
  return (
    <Suspense fallback={<OurCategoriesSkeleton />}>
      <OurCategoriesContent />
    </Suspense>
  );
};

export default OurCategories;
