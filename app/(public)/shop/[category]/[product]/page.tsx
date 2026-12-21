import { getProductBySlug } from "@/api/products";
import ProductDetailsClient from "@/components/product/ProductDetailsClient";
import ProductDetailsSkeleton from "@/components/skeleton/ProductDetailsSkeleton";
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
    };
  }

  const { product } = data;
  const primaryImage =
    product.seo?.ogImage ||
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url;

  const title = product.seo?.metaTitle || product.title;
  const description =
    product.seo?.metaDescription ||
    product.subtitle ||
    `Buy ${product.title} at Frmic. Available in ${product.category}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: primaryImage ? [{ url: primaryImage }] : undefined,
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
    redirect(`/shop/${product.categorySlug}/${product.slug}`);
  }

  return (
    <ProductDetailsClient
      product={product}
      relatedProducts={relatedProducts ?? []}
    />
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
