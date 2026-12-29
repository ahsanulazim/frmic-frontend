"use client";

import type { DashboardProduct } from "@/api/products";
import { useCart } from "@/context/CartProvider";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuShoppingBag } from "react-icons/lu";

interface ProductCardProps {
  product?: DashboardProduct;
}

const isSaleActiveByDate = (
  saleStartDate?: string,
  saleEndDate?: string,
  now = new Date(),
) => {
  if (saleStartDate && now < new Date(saleStartDate)) return false;
  if (saleEndDate && now > new Date(saleEndDate)) return false;
  return true;
};

const resolveCardPricing = (product: DashboardProduct) => {
  const saleActive = isSaleActiveByDate(
    product.saleStartDate,
    product.saleEndDate,
  );

  if (product.hasVariants) {
    const activeVariants = (product.variants ?? []).filter(
      (variant) => variant.isActive !== false,
    );

    if (activeVariants.length > 0) {
      const lowest = activeVariants.reduce((best, current) => {
        const bestHasDiscount =
          saleActive &&
          best.salePrice !== undefined &&
          best.salePrice < best.regularPrice;
        const bestEffective = bestHasDiscount
          ? best.salePrice!
          : best.regularPrice;

        const currentHasDiscount =
          saleActive &&
          current.salePrice !== undefined &&
          current.salePrice < current.regularPrice;
        const currentEffective = currentHasDiscount
          ? current.salePrice!
          : current.regularPrice;

        return currentEffective < bestEffective ? current : best;
      });

      const hasDiscount =
        saleActive &&
        lowest.salePrice !== undefined &&
        lowest.salePrice < lowest.regularPrice;
      const effectivePrice = hasDiscount
        ? lowest.salePrice!
        : lowest.regularPrice;

      return {
        regularPrice: lowest.regularPrice,
        effectivePrice,
        hasDiscount,
      };
    }
  }

  const hasDiscount =
    saleActive &&
    product.salePrice !== undefined &&
    product.salePrice < product.regularPrice;
  const effectivePrice = hasDiscount
    ? product.salePrice!
    : product.regularPrice;

  return {
    regularPrice: product.regularPrice,
    effectivePrice,
    hasDiscount,
  };
};

const ProductCard = ({ product }: ProductCardProps) => {
  const router = useRouter();
  const { addToCart, openCartDrawer } = useCart();

  if (!product) {
    return (
      <div className="card max-lg:card-sm bg-base-100 overflow-hidden">
        <Link href="/frames/category/product" className="relative">
          <div className="badge badge-sm absolute top-2 left-2 bg-brand-primary border-brand-primary text-white">
            17% off
          </div>
          <Image
            width={600}
            height={600}
            className="aspect-square object-cover w-full"
            src="/product/Botanical-Art.png"
            alt="Framed Poster"
          />
        </Link>
        <div className="card-body">
          <Link href="/frames/category/product">
            <h2 className="card-title text-sm line-clamp-2">
              Lorem ipsum dolor sit amet conse ctetur adipisicing elit.
            </h2>
          </Link>
          <div className="space-x-3">
            <span className="text-lg font-bold font-inter-tight text-brand-primary">
              <span className="font-hind-siliguri">৳</span>1000
            </span>
            <span className="font-inter-tight line-through opacity-70">
              <span className="font-hind-siliguri">৳</span>1200
            </span>
          </div>
          <div className="card-actions">
            <Link href="/frames/category/product" className="w-full">
              <button className="btn btn-brand-primary w-full">
                <LuShoppingBag /> Add to Cart
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const primaryImage =
    product.images?.find((img) => img.isPrimary) ?? product.images?.[0];
  const imageUrl = primaryImage?.url || "/product/Botanical-Art.png";
  const imageAlt = primaryImage?.alt || product.title;
  const categorySlug = product.categorySlug || "all";
  const productHref = `/frames/${categorySlug}/${product.slug}`;

  const { regularPrice, effectivePrice, hasDiscount } =
    resolveCardPricing(product);
  const discountPercent =
    hasDiscount && regularPrice > 0
      ? Math.round(((regularPrice - effectivePrice) / regularPrice) * 100)
      : 0;

  const isSimpleOutOfStock =
    !product.hasVariants &&
    product.trackQuantity !== false &&
    !product.allowBackorder &&
    (product.stock ?? 0) <= 0;

  const handleAddToCart = () => {
    if (product.hasVariants) {
      router.push(productHref);
      return;
    }

    if (isSimpleOutOfStock) return;

    const maxStock =
      product.trackQuantity === false || product.allowBackorder
        ? null
        : (product.stock ?? 0);

    const added = addToCart(
      {
        productId: product._id,
        slug: product.slug,
        category: product.category,
        categorySlug,
        title: product.title,
        image: imageUrl,
        sku: product.sku || undefined,
        unitPrice: effectivePrice,
        regularPrice,
        maxStock,
        freeShipping: product.freeShipping,
        weightGrams: product.weightGrams ?? 0,
      },
      1,
    );

    if (added) {
      openCartDrawer();
    }
  };

  return (
    <div className="card max-lg:card-sm bg-base-100 overflow-hidden shadow-sm hover:shadow-lg">
      <Link href={productHref} className="relative">
        {discountPercent > 0 && (
          <div className="badge badge-sm absolute top-2 left-2 bg-brand-primary border-brand-primary text-white">
            {discountPercent}% off
          </div>
        )}
        <Image
          width={600}
          height={600}
          className="aspect-square object-cover w-full"
          src={imageUrl}
          alt={imageAlt}
        />
      </Link>
      <div className="card-body justify-between">
        <div>
          <Link href={productHref}>
            <h2 className="card-title text-sm line-clamp-2">{product.title}</h2>
          </Link>
          <div className="space-x-3">
            <span className="text-lg font-bold font-inter-tight text-brand-primary">
              <span className="font-hind-siliguri">৳</span>
              {effectivePrice}
            </span>
            {hasDiscount && (
              <span className="font-inter-tight line-through opacity-70">
                <span className="font-hind-siliguri">৳</span>
                {regularPrice}
              </span>
            )}
          </div>
        </div>
        <div className="card-actions">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isSimpleOutOfStock}
            className="btn btn-brand-primary w-full disabled:opacity-50"
          >
            <LuShoppingBag />
            {isSimpleOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
