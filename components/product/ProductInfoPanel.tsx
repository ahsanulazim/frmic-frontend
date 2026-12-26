"use client";

import type { DashboardProduct } from "@/api/products";
import Link from "next/link";
import {
  FaFacebook,
  FaFacebookMessenger,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { LuCheck, LuPackageCheck, LuTruck } from "react-icons/lu";
import ProductVariantSelector from "./ProductVariantSelector";
import type { ProductPricing, ProductVariantItem } from "./useProductDetails";

interface ProductInfoPanelProps {
  product: DashboardProduct;
  categoryHref: string;
  pricing: ProductPricing;
  selectedVariant: ProductVariantItem | null;
  selectedOptions: Record<string, string>;
  onOptionSelect: (optionName: string, value: string) => void;
  variantUnavailable: boolean;
  maxStock: number | null;
  isOutOfStock: boolean;
  isLowStock: boolean;
  activeSku: string;
  inCartQty: number;
  effectiveQuantity: number;
  onQuantityChange: (qty: number) => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
  shareUrl: string;
}

const ProductInfoPanel = ({
  product,
  categoryHref,
  pricing,
  selectedVariant,
  selectedOptions,
  onOptionSelect,
  variantUnavailable,
  maxStock,
  isOutOfStock,
  isLowStock,
  activeSku,
  inCartQty,
  effectiveQuantity,
  onQuantityChange,
  onAddToCart,
  onBuyNow,
  shareUrl,
}: ProductInfoPanelProps) => {
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(product.title);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={categoryHref} className="badge badge-soft badge-accent">
          {product.category}
        </Link>
        {product.subcategory && (
          <span className="badge badge-soft">{product.subcategory}</span>
        )}
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold">{product.title}</h1>

      {product.subtitle && (
        <p className="text-base-content/75">{product.subtitle}</p>
      )}

      {/* Price & Stock */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <span className="font-bold text-2xl sm:text-3xl text-brand-primary">
          <span className="font-hind-siliguri">৳</span>
          {pricing.effectivePrice}
        </span>
        {pricing.hasDiscount && (
          <span className="text-xl opacity-60 line-through">
            <span className="font-hind-siliguri">৳</span>
            {pricing.regularPrice}
          </span>
        )}

        {variantUnavailable ? (
          <span className="badge badge-soft badge-error">
            Combination Unavailable
          </span>
        ) : isOutOfStock ? (
          <span className="badge badge-soft badge-error">Out of Stock</span>
        ) : isLowStock ? (
          <span className="badge badge-soft badge-warning">
            Only {maxStock} left
          </span>
        ) : (
          <span className="badge badge-soft badge-success gap-1">
            <LuCheck className="size-3.5" /> In Stock
          </span>
        )}
      </div>

      {/* Variant-specific description if available */}
      {selectedVariant?.description && (
        <p className="text-sm text-base-content/80">
          {selectedVariant.description}
        </p>
      )}

      {/* Dynamic Variant Options */}
      {product.hasVariants && product.variantOptions?.length > 0 && (
        <ProductVariantSelector
          variantOptions={product.variantOptions}
          selectedOptions={selectedOptions}
          onOptionSelect={onOptionSelect}
        />
      )}

      {/* Quantity & CTA Buttons */}
      <div className="flex max-[390px]:flex-col min-[390px]:items-center gap-2 pt-3">
        <div className="join border border-base-300 rounded-box bg-base-100 max-[390px]:self-start">
          <button
            type="button"
            onClick={() =>
              onQuantityChange(Math.max(1, effectiveQuantity - 1))
            }
            disabled={effectiveQuantity <= 1 || isOutOfStock}
            className="btn btn-sm btn-ghost join-item"
            aria-label="Decrease quantity"
          >
            -
          </button>
          <span className="px-4 py-1 flex items-center font-semibold text-sm">
            {effectiveQuantity}
          </span>
          <button
            type="button"
            onClick={() =>
              onQuantityChange(
                maxStock !== null
                  ? Math.min(maxStock, effectiveQuantity + 1)
                  : effectiveQuantity + 1,
              )
            }
            disabled={
              isOutOfStock ||
              (maxStock !== null && effectiveQuantity >= maxStock)
            }
            className="btn btn-sm btn-ghost join-item"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <div className="flex-1 gap-2 flex items-center">
          <button
            type="button"
            onClick={onAddToCart}
            disabled={isOutOfStock}
            className="btn btn-brand-primary rounded-full flex-1 disabled:opacity-50"
          >
            Add to Cart{inCartQty > 0 ? ` (${inCartQty})` : ""}
          </button>
          <button
            type="button"
            onClick={onBuyNow}
            disabled={isOutOfStock}
            className="btn btn-brand-secondary rounded-full flex-1 disabled:opacity-50"
          >
            Buy Now
          </button>
        </div>
      </div>

      {/* Shipping Highlights */}
      {(product.freeShipping || product.isFragile) && (
        <div className="flex flex-wrap gap-4 pt-1 text-xs text-base-content/75">
          {product.freeShipping && (
            <span className="flex items-center gap-1.5 text-success font-medium">
              <LuTruck className="size-4" /> Free Shipping Available
            </span>
          )}
          {product.isFragile && (
            <span className="flex items-center gap-1.5">
              <LuPackageCheck className="size-4 text-brand-primary" />
              Protective Fragile Packaging
            </span>
          )}
        </div>
      )}

      <div className="divider"></div>

      {/* SKU, Brand, Tags, Share */}
      <div className="space-y-2 text-sm">
        <p>
          <span className="font-bold">SKU : </span>
          <span>{activeSku}</span>
        </p>
        {product.brand && (
          <p>
            <span className="font-bold">Brand : </span>
            <span>{product.brand}</span>
          </p>
        )}
        {product.tags && product.tags.length > 0 && (
          <p className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold">Tags : </span>
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="badge badge-sm badge-ghost border-base-300"
              >
                {tag}
              </span>
            ))}
          </p>
        )}
        <div className="flex items-center gap-2 pt-1">
          <span className="font-bold">Share : </span>
          <div className="flex items-center gap-2.5">
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-square rounded-box lg:btn-sm"
              aria-label="Share on Facebook"
            >
              <FaFacebook className="xl:size-4" />
            </a>
            <a
              href={`fb-messenger://share/?link=${encodedUrl}`}
              className="btn btn-square rounded-box lg:btn-sm"
              aria-label="Share on Messenger"
            >
              <FaFacebookMessenger className="xl:size-4" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-square rounded-box lg:btn-sm"
              aria-label="Share on X"
            >
              <FaXTwitter className="xl:size-4" />
            </a>
            <a
              href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-square rounded-box lg:btn-sm"
              aria-label="Share on WhatsApp"
            >
              <FaWhatsapp className="xl:size-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductInfoPanel;
