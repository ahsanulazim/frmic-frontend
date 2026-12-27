import { getProductBySlug } from "@/api/products";
import ProductDetailsClient from "@/components/product/ProductDetailsClient";
import ProductDetailsSkeleton from "@/components/skeleton/ProductDetailsSkeleton";
import { resolveLowestProductPrice } from "@/lib/productPricing";
import {
  DEFAULT_OG_IMAGE,
  NOINDEX_ROBOTS,
  SITE_NAME,
  SITE_URL,
  serializeJsonLd,
  toAbsoluteUrl,
} from "@/lib/seo";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

interface ProductPageProps {
  params: Promise<{
    category: string;
    product: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { product: productSlug } = await params;
  const data = await getProductBySlug(productSlug);

  if (!data?.product) {
    return {
      title: "Product Not Found",
      robots: NOINDEX_ROBOTS,
    };
  }

  const { product } = data;
  const primaryImage =
    product.seo?.ogImage ||
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    DEFAULT_OG_IMAGE;

  const title = product.seo?.metaTitle || product.title;
  const description =
    product.seo?.metaDescription ||
    product.subtitle ||
    `Buy ${product.title} at Framic. Available in ${product.category}.`;
  const canonicalPath = `/frames/${product.categorySlug || "all"}/${product.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalPath,
      type: "website",
      images: [{ url: primaryImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [primaryImage],
    },
  };
}

const ProductPageContent = async ({ params }: ProductPageProps) => {
  const { category, product: productSlug } = await params;
  const data = await getProductBySlug(productSlug);

  if (!data?.product) {
    notFound();
  }

  const { product, relatedProducts } = data;

  if (product.categorySlug && product.categorySlug !== category) {
    redirect(`/frames/${product.categorySlug}/${product.slug}`);
  }

  const categorySlug = product.categorySlug || category || "all";
  const productUrl = `${SITE_URL}/frames/${categorySlug}/${product.slug}`;
  const categoryUrl = `${SITE_URL}/frames/${categorySlug}`;

  const imageUrls = (product.images ?? [])
    .map((img) => img.url)
    .filter(Boolean)
    .map((url) => toAbsoluteUrl(url));
  if (imageUrls.length === 0) {
    imageUrls.push(toAbsoluteUrl(DEFAULT_OG_IMAGE));
  }

  const pricing = resolveLowestProductPrice(product);

  const hasStock = product.hasVariants
    ? (product.variants ?? []).some(
        (v) =>
          v.isActive !== false &&
          (product.trackQuantity === false ||
            product.allowBackorder ||
            (v.stock ?? 0) > 0),
      )
    : product.trackQuantity === false ||
      product.allowBackorder ||
      (product.stock ?? 0) > 0;

  const plainDescription =
    product.seo?.metaDescription ||
    product.subtitle ||
    (product.description
      ? product.description
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
      : "") ||
    `Buy ${product.title} at ${SITE_NAME}.`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.title,
        description: plainDescription,
        image: imageUrls,
        sku: product.sku || product.slug,
        brand: {
          "@type": "Brand",
          name: SITE_NAME,
        },
        category: product.category,
        offers: {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "BDT",
          price: pricing.effectivePrice,
          availability: hasStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Frames",
            item: `${SITE_URL}/frames`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.category,
            item: categoryUrl,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: product.title,
            item: productUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productJsonLd) }}
      />
      <ProductDetailsClient
        product={product}
        relatedProducts={relatedProducts ?? []}
      />
    </>
  );
};

const ProductPage = ({ params }: ProductPageProps) => {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
};

export default ProductPage;
