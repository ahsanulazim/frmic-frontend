"use client";

import type { DashboardProduct } from "@/api/products";
import SimilerProductCard from "@/components/layout/SimilerProductCard";
import ThumbnailCarousel from "@/components/layout/ThumbnailCarousel";
import type { EmblaOptionsType } from "embla-carousel";
import { useEffect, useRef } from "react";
import { trackMetaEvent } from "@/lib/metaPixel";
import ProductBreadcrumbs from "./ProductBreadcrumbs";
import ProductDetailsTabs from "./ProductDetailsTabs";
import ProductInfoPanel from "./ProductInfoPanel";
import ProductMobileStickyBar from "./ProductMobileStickyBar";
import { useProductDetails } from "./useProductDetails";

interface ProductDetailsClientProps {
  product: DashboardProduct;
  relatedProducts: DashboardProduct[];
}

const CAROUSEL_OPTIONS: EmblaOptionsType = {};

const ProductDetailsClient = ({
  product,
  relatedProducts,
}: ProductDetailsClientProps) => {
  const {
    selectedOptions,
    selectedVariant,
    slides,
    pricing,
    variantUnavailable,
    maxStock,
    isOutOfStock,
    isLowStock,
    activeSku,
    inCartQty,
    effectiveQuantity,
    setQuantity,
    shareUrl,
    handleOptionSelect,
    handleAddToCart,
    handleBuyNow,
  } = useProductDetails(product);

  const categoryHref = `/frames/${product.categorySlug || "all"}`;
  const lastViewedProductIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!product._id || lastViewedProductIdRef.current === product._id) return;
    lastViewedProductIdRef.current = product._id;

    trackMetaEvent("ViewContent", {
      content_type: "product",
      content_ids: [product._id],
      content_name: product.title,
      content_category: product.category,
      currency: "BDT",
      value: pricing.effectivePrice,
      contents: [
        {
          id: product._id,
          quantity: 1,
          item_price: pricing.effectivePrice,
        },
      ],
    });
  }, [product._id, product.title, product.category, pricing.effectivePrice]);

  return (
    <main className="bg-base-100" data-theme="light">
      <ProductBreadcrumbs
        category={product.category}
        categoryHref={categoryHref}
        title={product.title}
      />

      {/* Main Product Section */}
      <section>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-360 mx-auto p-5">
          <div>
            <ThumbnailCarousel
              slides={slides}
              options={CAROUSEL_OPTIONS}
              activeImageUrl={selectedVariant?.image}
            />
          </div>

          <ProductInfoPanel
            product={product}
            categoryHref={categoryHref}
            pricing={pricing}
            selectedVariant={selectedVariant}
            selectedOptions={selectedOptions}
            onOptionSelect={handleOptionSelect}
            variantUnavailable={variantUnavailable}
            maxStock={maxStock}
            isOutOfStock={isOutOfStock}
            isLowStock={isLowStock}
            activeSku={activeSku}
            inCartQty={inCartQty}
            effectiveQuantity={effectiveQuantity}
            onQuantityChange={setQuantity}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            shareUrl={shareUrl}
          />
        </div>
      </section>

      {/* Tabs & Similar Products */}
      <section className="bg-base-300">
        <div className="max-w-360 p-5 mx-auto grid grid-cols-1 lg:grid-cols-8 gap-5">
          <div className="lg:col-span-6">
            <ProductDetailsTabs
              productId={product._id}
              description={product.description}
              specifications={product.specifications}
            />
          </div>

          <div className="lg:col-span-2">
            <ul className="list bg-base-100 border-base-300 border rounded-box">
              <li className="p-4 pb-2 text-center font-bold text-brand-primary tracking-wide text-lg">
                You may Also Like
              </li>
              {relatedProducts.length > 0 ? (
                relatedProducts.map((related) => (
                  <SimilerProductCard key={related._id} product={related} />
                ))
              ) : (
                <li className="p-4 text-center text-sm text-base-content/60">
                  No similar products found.
                </li>
              )}
            </ul>
          </div>
        </div>
      </section>

      <ProductMobileStickyBar
        effectivePrice={pricing.effectivePrice}
        isOutOfStock={isOutOfStock}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />
    </main>
  );
};

export default ProductDetailsClient;
