import { getPublicAttributes } from "@/api/attributes";
import { getPublicCategories } from "@/api/categories";
import { getShopProducts } from "@/api/products";
import ShopCatalog from "@/components/shop/ShopCatalog";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Shop | Frmic",
  description:
    "Browse all framed posters, botanical art, and wall decor at Frmic.",
};

interface ShopPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    categories?: string;
    minPrice?: string;
    maxPrice?: string;
    availability?: string;
    attributes?: string;
    sort?: string;
  }>;
}

const ShopPageContent = async ({ searchParams }: ShopPageProps) => {
  const sp = await searchParams;
  const page = Math.max(Number(sp.page) || 1, 1);
  const search = sp.search?.trim() || undefined;

  const [categories, attributes, initialData] = await Promise.all([
    getPublicCategories({ activeOnly: true, includeCounts: true }),
    getPublicAttributes(),
    getShopProducts({
      page,
      limit: 12,
      status: "published",
      visibility: "public,featured",
      search,
      categories: sp.categories,
      minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
      maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
      availability: sp.availability,
      attributes: sp.attributes,
      sort: sp.sort,
    }),
  ]);

  return (
    <ShopCatalog
      title="Shop"
      showCategoryFilter={true}
      categories={categories}
      attributes={attributes}
      initialData={initialData}
    />
  );
};

const ShopPage = ({ searchParams }: ShopPageProps) => {
  return (
    <div data-theme="light">
      <Suspense
        fallback={
          <div className="max-w-360 mx-auto px-5 py-14">
            <div className="skeleton h-10 w-48 mx-auto mb-10" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton aspect-square w-full" />
              ))}
            </div>
          </div>
        }
      >
        <ShopPageContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

export default ShopPage;
