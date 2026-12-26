import { getPublicCategories } from "@/api/categories";
import { getShopProducts, type DashboardProduct } from "@/api/products";
import { SITE_URL } from "@/lib/seo";
import type { MetadataRoute } from "next";

async function getAllPublishedProducts(): Promise<DashboardProduct[]> {
  const collected: DashboardProduct[] = [];
  let page = 1;
  let totalPages = 1;
  const maxPages = 50;

  do {
    const res = await getShopProducts({
      page,
      limit: 100,
      status: "published",
      visibility: "public,featured",
    });
    if (!res.products.length) break;
    collected.push(...res.products);
    totalPages = Math.min(res.pagination?.totalPages ?? 1, maxPages);
    page += 1;
  } while (page <= totalPages);

  return collected;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [categories, products] = await Promise.all([
    getPublicCategories({ activeOnly: true }),
    getAllPublishedProducts(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/frames`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const categoryEntries: MetadataRoute.Sitemap = categories
    .filter((cat) => Boolean(cat.slug))
    .map((cat) => ({
      url: `${SITE_URL}/frames/${cat.slug}`,
      lastModified: cat.updatedAt ? new Date(cat.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const productEntries: MetadataRoute.Sitemap = products
    .filter((product) => Boolean(product.slug))
    .map((product) => ({
      url: `${SITE_URL}/frames/${product.categorySlug || "all"}/${product.slug}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}
