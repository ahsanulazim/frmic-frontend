"use client";

import type { DashboardProduct } from "@/api/products";
import SimilerProductCard from "@/components/layout/SimilerProductCard";
import ThumbnailCarousel, {
  type ProductImagesType,
} from "@/components/layout/ThumbnailCarousel";
import { useCart } from "@/context/CartProvider";
import { resolveEffectivePrice } from "@/lib/productPricing";
import type { EmblaOptionsType } from "embla-carousel";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  FaFacebook,
  FaFacebookMessenger,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { LuCheck, LuHouse, LuPackageCheck, LuTruck } from "react-icons/lu";

interface ProductDetailsClientProps {
  product: DashboardProduct;
  relatedProducts: DashboardProduct[];
}

type ProductVariantItem = NonNullable<DashboardProduct["variants"]>[number] & {
  _id?: string;
};

const CAROUSEL_OPTIONS: EmblaOptionsType = {};

const sanitizeHtml = (html: string): string => {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
};

const ProductDetailsClient = ({
  product,
  relatedProducts,
}: ProductDetailsClientProps) => {
  const router = useRouter();
  const { addToCart, openCartDrawer, getItemQuantity } = useCart();

  const activeVariants = useMemo<ProductVariantItem[]>(
    () =>
      (product.variants ?? []).filter(
        (variant) => variant.isActive !== false,
      ) as ProductVariantItem[],
    [product.variants],
  );

  // Initial selected options from the first active variant, or first value of each option
  const initialOptions = useMemo<Record<string, string>>(() => {
    if (!product.hasVariants || !product.variantOptions?.length) return {};

    if (activeVariants.length > 0) {
      const firstVariantOptions = activeVariants[0].options ?? {};
      const resolved: Record<string, string> = {};
      for (const opt of product.variantOptions) {
        if (firstVariantOptions[opt.name]) {
          resolved[opt.name] = firstVariantOptions[opt.name];
        } else if (opt.values?.[0]) {
          resolved[opt.name] = opt.values[0];
        }
      }
      return resolved;
    }

    const fallback: Record<string, string> = {};
    for (const opt of product.variantOptions) {
      if (opt.values?.[0]) {
        fallback[opt.name] = opt.values[0];
      }
    }
    return fallback;
  }, [product.hasVariants, product.variantOptions, activeVariants]);

  const [selectedOptions, setSelectedOptions] =
    useState<Record<string, string>>(initialOptions);
  const [quantity, setQuantity] = useState<number>(1);
  const shareUrl = useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => "",
  );

  // Match active variant for current selectedOptions
  const selectedVariant = useMemo<ProductVariantItem | null>(() => {
    if (!product.hasVariants || activeVariants.length === 0) return null;
    const optionKeys = Object.keys(selectedOptions);
    if (optionKeys.length === 0) return activeVariants[0] ?? null;

    return (
      activeVariants.find((variant) =>
        optionKeys.every(
          (key) => variant.options?.[key] === selectedOptions[key],
        ),
      ) ?? null
    );
  }, [product.hasVariants, activeVariants, selectedOptions]);

  // Build ordered gallery images (include variant images if not already in product.images)
  const slides = useMemo<ProductImagesType[]>(() => {
    const sorted = [...(product.images ?? [])].sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      return (a.order ?? 0) - (b.order ?? 0);
    });

    const urls = new Set(sorted.map((img) => img.url));
    const merged: ProductImagesType[] = sorted.map((img, index) => ({
      id: index,
      title: img.alt || `${product.title} ${index + 1}`,
      image: img.url,
    }));

    for (const variant of activeVariants) {
      if (variant.image && !urls.has(variant.image)) {
        urls.add(variant.image);
        merged.push({
          id: merged.length,
          title: `${product.title} - ${variant.sku}`,
          image: variant.image,
        });
      }
    }

    if (merged.length === 0) {
      merged.push({
        id: 0,
        title: product.title,
        image: "/product/Botanical-Art.png",
      });
    }

    return merged;
  }, [product.images, product.title, activeVariants]);

  // Effective pricing
  const pricing = useMemo(() => {
    const regularPrice = selectedVariant
      ? selectedVariant.regularPrice
      : product.regularPrice;
    const salePrice = selectedVariant
      ? selectedVariant.salePrice
      : product.salePrice;

    return resolveEffectivePrice(
      regularPrice,
      salePrice,
      product.saleStartDate,
      product.saleEndDate,
    );
  }, [
    selectedVariant,
    product.regularPrice,
    product.salePrice,
    product.saleStartDate,
    product.saleEndDate,
  ]);

  // Stock & availability
  const variantUnavailable =
    product.hasVariants &&
    product.variantOptions?.length > 0 &&
    !selectedVariant;

  const rawStock = selectedVariant ? selectedVariant.stock : product.stock;
  const maxStock =
    !product.trackQuantity || product.allowBackorder ? null : rawStock;
  const isOutOfStock =
    variantUnavailable || (maxStock !== null && maxStock <= 0);
  const isLowStock =
    !isOutOfStock &&
    maxStock !== null &&
    maxStock <= (product.lowStockThreshold ?? 5);

  const activeSku = selectedVariant?.sku || product.sku || "N/A";
  const variantIdForCart = selectedVariant
    ? selectedVariant._id || selectedVariant.sku
    : undefined;
  const inCartQty = getItemQuantity(product._id, variantIdForCart);

  const effectiveQuantity =
    maxStock !== null && maxStock > 0
      ? Math.min(Math.max(1, quantity), maxStock)
      : Math.max(1, quantity);

  const handleOptionSelect = (optionName: string, value: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionName]: value,
    }));
  };

  const buildCartPayload = () => {
    const primaryImage =
      selectedVariant?.image ||
      product.images?.find((img) => img.isPrimary)?.url ||
      product.images?.[0]?.url ||
      "/product/Botanical-Art.png";

    return {
      productId: product._id,
      slug: product.slug,
      category: product.category,
      categorySlug: product.categorySlug || "all",
      title: product.title,
      image: primaryImage,
      sku: activeSku !== "N/A" ? activeSku : undefined,
      variantId: variantIdForCart,
      variantOptions:
        product.hasVariants && Object.keys(selectedOptions).length > 0
          ? selectedOptions
          : undefined,
      unitPrice: pricing.effectivePrice,
      regularPrice: pricing.regularPrice,
      maxStock,
      freeShipping: product.freeShipping,
    };
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const added = addToCart(buildCartPayload(), effectiveQuantity);
    if (added) {
      openCartDrawer();
    }
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    const added = addToCart(buildCartPayload(), effectiveQuantity);
    if (added) {
      router.push("/cart/checkout");
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(product.title);
  const categoryHref = `/shop/${product.categorySlug || "all"}`;
  const cleanDescriptionHtml = useMemo(
    () => sanitizeHtml(product.description || ""),
    [product.description],
  );

  return (
    <main className="bg-base-100" data-theme="light">
      {/* Breadcrumbs */}
      <section>
        <div className="max-w-360 mx-auto px-5 mt-22">
          <div className="breadcrumbs text-sm">
            <ul>
              <li>
                <Link href="/" aria-label="Home">
                  <LuHouse />
                </Link>
              </li>
              <li>
                <Link href="/shop">Shop</Link>
              </li>
              <li>
                <Link href={categoryHref}>{product.category}</Link>
              </li>
              <li>{product.title}</li>
            </ul>
          </div>
        </div>
      </section>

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

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={categoryHref}
                className="badge badge-soft badge-accent"
              >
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
                <span className="badge badge-soft badge-error">
                  Out of Stock
                </span>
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
              <div className="space-y-4 pt-2">
                {product.variantOptions.map((option) => {
                  const selectedVal = selectedOptions[option.name];
                  const terms =
                    option.terms && option.terms.length > 0
                      ? option.terms
                      : option.values.map((v) => ({
                          label: v,
                          colorHex: "",
                          imageUrl: "",
                        }));

                  return (
                    <div key={option.name}>
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-base">{option.name}</h2>
                        {selectedVal && (
                          <span className="text-sm text-base-content/70">
                            : {selectedVal}
                          </span>
                        )}
                      </div>

                      {option.type === "color" ? (
                        <div className="mt-2.5 flex flex-wrap items-center gap-3">
                          {terms.map((term) => {
                            const isSelected = selectedVal === term.label;
                            return (
                              <button
                                key={term.label}
                                type="button"
                                onClick={() =>
                                  handleOptionSelect(option.name, term.label)
                                }
                                title={term.label}
                                aria-label={`${option.name}: ${term.label}`}
                                className={`w-8 h-8 rounded-full border transition-all cursor-pointer ${
                                  isSelected
                                    ? "ring-2 ring-brand-primary ring-offset-2 ring-offset-base-100 scale-105"
                                    : "ring-1 ring-base-300 hover:scale-105"
                                }`}
                                style={{
                                  backgroundColor: term.colorHex || "#d4d4d8",
                                }}
                              />
                            );
                          })}
                        </div>
                      ) : option.type === "image" ? (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                          {terms.map((term) => {
                            const isSelected = selectedVal === term.label;
                            return (
                              <button
                                key={term.label}
                                type="button"
                                onClick={() =>
                                  handleOptionSelect(option.name, term.label)
                                }
                                title={term.label}
                                className={`rounded-box overflow-hidden border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-brand-primary ring-1 ring-brand-primary"
                                    : "border-base-300 opacity-80 hover:opacity-100"
                                }`}
                              >
                                {term.imageUrl ? (
                                  <Image
                                    src={term.imageUrl}
                                    alt={term.label}
                                    width={44}
                                    height={44}
                                    unoptimized
                                    className="w-11 h-11 object-cover"
                                  />
                                ) : (
                                  <span className="px-3 py-1.5 text-xs font-medium block">
                                    {term.label}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {terms.map((term) => {
                            const isSelected = selectedVal === term.label;
                            return (
                              <button
                                key={term.label}
                                type="button"
                                onClick={() =>
                                  handleOptionSelect(option.name, term.label)
                                }
                                className={`btn btn-sm ${
                                  isSelected
                                    ? "btn-brand-primary"
                                    : "btn-outline border-base-300"
                                }`}
                              >
                                {term.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quantity & CTA Buttons */}
            <div className="flex max-[390px]:flex-col min-[390px]:items-center gap-2 pt-3">
              <div className="join border border-base-300 rounded-box bg-base-100 max-[390px]:self-start">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(Math.max(1, effectiveQuantity - 1))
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
                    setQuantity(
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
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="btn btn-brand-primary rounded-full flex-1 disabled:opacity-50"
                >
                  Add to Cart{inCartQty > 0 ? ` (${inCartQty})` : ""}
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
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
        </div>
      </section>

      {/* Tabs & Similar Products */}
      <section className="bg-base-300">
        <div className="max-w-360 p-5 mx-auto grid grid-cols-1 lg:grid-cols-8 gap-5">
          <div className="lg:col-span-6">
            <div className="tabs max-xs:tabs-sm tabs-border">
              <input
                type="radio"
                name="product_detail_tabs"
                className="tab"
                aria-label="Description"
                defaultChecked
              />
              <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
                {cleanDescriptionHtml ? (
                  <div
                    className="prose prose-sm sm:prose-base max-w-none [&_img]:rounded-xl [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_a]:text-brand-primary [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: cleanDescriptionHtml }}
                  />
                ) : (
                  <p className="text-base-content/60">
                    No detailed description available for this product.
                  </p>
                )}
              </div>

              <input
                type="radio"
                name="product_detail_tabs"
                className="tab"
                aria-label="Specification"
              />
              <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
                {product.specifications && product.specifications.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="table table-zebra">
                      <tbody>
                        {product.specifications.map((spec, idx) => (
                          <tr key={`${spec.key}-${idx}`}>
                            <th className="w-1/3 font-semibold">{spec.key}</th>
                            <td>{spec.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-base-content/60">
                    No specifications listed for this product.
                  </p>
                )}
              </div>

              <input
                type="radio"
                name="product_detail_tabs"
                className="tab"
                aria-label="Reviews"
              />
              <div className="tab-content border-base-300 bg-base-100 p-5 lg:p-10">
                <p className="text-base-content/60">
                  No reviews yet. Customer reviews will be available soon.
                </p>
              </div>
            </div>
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

      {/* Mobile Sticky Bottom Bar */}
      <section>
        <div className="lg:hidden fixed bottom-16 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-zinc-200 px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[11px] text-zinc-400 uppercase font-medium">
              Price
            </span>
            <span className="font-bold text-xl min-[390px]:text-2xl text-brand-primary">
              <span className="font-hind-siliguri">৳</span>
              {pricing.effectivePrice}
            </span>
          </div>
          <div className="gap-2 flex items-center">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="btn max-[390px]:btn-sm btn-brand-primary rounded-full disabled:opacity-50"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="btn max-[390px]:btn-sm btn-brand-secondary rounded-full disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProductDetailsClient;
