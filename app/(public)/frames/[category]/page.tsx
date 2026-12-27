import { getPublicAttributes } from "@/api/attributes";
import { getPublicCategories } from "@/api/categories";
import { getShopProducts } from "@/api/products";
import ShopCatalog from "@/components/shop/ShopCatalog";
import { DEFAULT_OG_IMAGE, NOINDEX_ROBOTS, SITE_NAME } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
  searchParams: Promise<{
    page?: string;
    minPrice?: string;
    maxPrice?: string;
    availability?: string;
    attributes?: string;
    sort?: string;
  }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const categories = await getPublicCategories({ activeOnly: true });
  const matched = categories.find(
    (c) => c.slug.toLowerCase() === categorySlug.toLowerCase(),
  );

  if (!matched) {
    return {
      title: "Category Not Found",
      robots: NOINDEX_ROBOTS,
    };
  }

  const description =
    matched.description ||
    `Explore ${matched.name} framed art and posters at Framic.`;
  const imageUrl = matched.image?.url || DEFAULT_OG_IMAGE;
  const canonicalPath = `/frames/${matched.slug}`;

  return {
    title: matched.name,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${matched.name} | ${SITE_NAME}`,
      description,
      url: canonicalPath,
      type: "website",
      images: [{ url: imageUrl }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${matched.name} | ${SITE_NAME}`,
      description,
      images: [imageUrl],
    },
  };
}

const CategoryPageContent = async ({
  params,
  searchParams,
}: CategoryPageProps) => {
  const [{ category: categorySlug }, sp] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = Math.max(Number(sp.page) || 1, 1);

  const [categories, attributes, initialData] = await Promise.all([
    getPublicCategories({ activeOnly: true }),
    getPublicAttributes(),
    getShopProducts({
      page,
      limit: 12,
      status: "published",
      visibility: "public,featured",
      categorySlug,
      minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
      maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
      availability: sp.availability,
      attributes: sp.attributes,
      sort: sp.sort,
    }),
  ]);

  const matchedCategory = categories.find(
    (c) => c.slug.toLowerCase() === categorySlug.toLowerCase(),
  );

  if (!matchedCategory) {
    notFound();
  }

  return (
    <ShopCatalog
      title={matchedCategory.name}
      categorySlug={matchedCategory.slug}
      showCategoryFilter={false}
      categories={categories}
      attributes={attributes}
      initialData={initialData}
    />
  );
};

const CategoryPage = ({ params, searchParams }: CategoryPageProps) => {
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
        <CategoryPageContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

export default CategoryPage;
