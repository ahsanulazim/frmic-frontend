import type { DashboardProduct } from "@/api/products";
import { resolveLowestProductPrice } from "@/lib/productPricing";
import Image from "next/image";
import Link from "next/link";

interface SimilerProductCardProps {
  product?: DashboardProduct;
}

const SimilerProductCard = ({ product }: SimilerProductCardProps) => {
  if (!product) {
    return null;
  }

  const primaryImage =
    product.images?.find((img) => img.isPrimary) ?? product.images?.[0];
  const imageUrl = primaryImage?.url || "/product/Botanical-Art.png";
  const imageAlt = primaryImage?.alt || product.title;
  const productHref = `/frames/${product.categorySlug || "all"}/${product.slug}`;

  const { regularPrice, effectivePrice, hasDiscount } =
    resolveLowestProductPrice(product);

  return (
    <li className="list-row">
      <Link href={productHref}>
        <Image
          width={100}
          height={100}
          unoptimized
          className="aspect-square object-cover rounded-box"
          src={imageUrl}
          alt={imageAlt}
        />
      </Link>
      <div>
        <Link
          href={productHref}
          className="link link-hover hover:text-brand-primary"
        >
          <h2 className="card-title text-sm line-clamp-3">{product.title}</h2>
        </Link>
        <div className="space-x-3 mt-1">
          <span className="font-bold text-lg text-brand-primary">
            <span className="font-hind-siliguri">৳</span>
            {effectivePrice}
          </span>
          {hasDiscount && (
            <span className="opacity-70 line-through">
              <span className="font-hind-siliguri">৳</span>
              {regularPrice}
            </span>
          )}
        </div>
      </div>
    </li>
  );
};

export default SimilerProductCard;
