"use client";

import type { DashboardProduct } from "@/api/products";
import type { ProductImagesType } from "@/components/layout/ThumbnailCarousel";
import { useCart } from "@/context/CartProvider";
import { resolveEffectivePrice } from "@/lib/productPricing";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";

export type ProductVariantItem = NonNullable<
  DashboardProduct["variants"]
>[number] & {
  _id?: string;
};

export type ProductPricing = ReturnType<typeof resolveEffectivePrice>;

export const useProductDetails = (product: DashboardProduct) => {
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
    !product.trackQuantity ||
    product.allowBackorder ||
    rawStock === undefined ||
    rawStock === null
      ? null
      : rawStock;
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
      weightGrams: product.weightGrams ?? 0,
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

  return {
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
  };
};
