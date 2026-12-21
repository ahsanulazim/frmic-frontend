import type { DashboardProduct } from "@/api/products";

export const isSaleActiveByDate = (
  saleStartDate?: string,
  saleEndDate?: string,
  now = new Date(),
): boolean => {
  if (saleStartDate && now < new Date(saleStartDate)) return false;
  if (saleEndDate && now > new Date(saleEndDate)) return false;
  return true;
};

export const resolveEffectivePrice = (
  regularPrice: number,
  salePrice?: number,
  saleStartDate?: string,
  saleEndDate?: string,
) => {
  const saleActive = isSaleActiveByDate(saleStartDate, saleEndDate);
  const hasDiscount =
    saleActive && salePrice !== undefined && salePrice < regularPrice;
  const effectivePrice = hasDiscount ? salePrice! : regularPrice;
  const discountPercent =
    hasDiscount && regularPrice > 0
      ? Math.round(((regularPrice - effectivePrice) / regularPrice) * 100)
      : 0;

  return {
    regularPrice,
    effectivePrice,
    hasDiscount,
    discountPercent,
  };
};

export const resolveLowestProductPrice = (product: DashboardProduct) => {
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
        const bestPrice =
          saleActive &&
          best.salePrice !== undefined &&
          best.salePrice < best.regularPrice
            ? best.salePrice
            : best.regularPrice;

        const currentPrice =
          saleActive &&
          current.salePrice !== undefined &&
          current.salePrice < current.regularPrice
            ? current.salePrice
            : current.regularPrice;

        return currentPrice < bestPrice ? current : best;
      });

      return resolveEffectivePrice(
        lowest.regularPrice,
        lowest.salePrice,
        product.saleStartDate,
        product.saleEndDate,
      );
    }
  }

  return resolveEffectivePrice(
    product.regularPrice,
    product.salePrice,
    product.saleStartDate,
    product.saleEndDate,
  );
};
