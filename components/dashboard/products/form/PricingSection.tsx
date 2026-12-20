"use client";

import { useFormContext } from "react-hook-form";
import { LuBadgePercent, LuCoins } from "react-icons/lu";
import type { ProductFormValues } from "@/schema/productSchema";

const PricingSection = () => {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<ProductFormValues>();

  const regularPrice = watch("regularPrice") || 0;
  const salePrice = watch("salePrice");
  const costPrice = watch("costPrice");

  const effectivePrice =
    salePrice !== undefined && salePrice > 0 && salePrice <= regularPrice
      ? salePrice
      : regularPrice;

  const discountPercent =
    regularPrice > 0 && salePrice !== undefined && salePrice < regularPrice
      ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
      : 0;

  const profit =
    costPrice !== undefined && costPrice >= 0
      ? effectivePrice - costPrice
      : null;

  const marginPercent =
    profit !== null && effectivePrice > 0
      ? Math.round((profit / effectivePrice) * 100)
      : null;

  return (
    <div className="card bg-base-100 border border-base-300">
      <div className="card-body p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LuCoins className="w-5 h-5 text-brand-primary" />
            <div>
              <h2 className="font-bold text-base">Pricing (BDT ৳)</h2>
              <p className="text-xs opacity-70">
                Set base product pricing and optional scheduled discounts
              </p>
            </div>
          </div>

          {discountPercent > 0 && (
            <span className="badge badge-success gap-1">
              <LuBadgePercent className="w-3.5 h-3.5" /> {discountPercent}% OFF
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Regular Price (৳) *
              </span>
            </label>
            <input
              type="number"
              min={0}
              step="1"
              placeholder="e.g. 1200"
              className="input input-sm input-bordered w-full"
              {...register("regularPrice", { valueAsNumber: true })}
            />
            {errors.regularPrice && (
              <p className="text-error text-xs mt-1">
                {errors.regularPrice.message}
              </p>
            )}
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Sale Price (৳)
              </span>
            </label>
            <input
              type="number"
              min={0}
              step="1"
              placeholder="Optional"
              className="input input-sm input-bordered w-full"
              {...register("salePrice", {
                setValueAs: (v) =>
                  v === "" || v === null || Number.isNaN(Number(v))
                    ? undefined
                    : Number(v),
              })}
            />
            {errors.salePrice && (
              <p className="text-error text-xs mt-1">
                {errors.salePrice.message}
              </p>
            )}
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Cost per Item (৳) — Admin Only
              </span>
            </label>
            <input
              type="number"
              min={0}
              step="1"
              placeholder="Optional"
              className="input input-sm input-bordered w-full"
              {...register("costPrice", {
                setValueAs: (v) =>
                  v === "" || v === null || Number.isNaN(Number(v))
                    ? undefined
                    : Number(v),
              })}
            />
          </div>
        </div>

        {/* Profit / Margin Summary */}
        {profit !== null && (
          <div className="flex flex-wrap items-center gap-4 p-3 rounded-box bg-base-200/60 text-xs">
            <span>
              Selling Price: <strong>৳{effectivePrice.toLocaleString()}</strong>
            </span>
            <span>
              Estimated Profit:{" "}
              <strong
                className={profit >= 0 ? "text-success" : "text-error"}
              >
                ৳{profit.toLocaleString()}
              </strong>
            </span>
            {marginPercent !== null && (
              <span>
                Margin: <strong>{marginPercent}%</strong>
              </span>
            )}
          </div>
        )}

        {/* Scheduled Sale Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-base-200">
          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Sale Start Date (Optional)
              </span>
            </label>
            <input
              type="datetime-local"
              className="input input-sm input-bordered w-full"
              {...register("saleStartDate")}
            />
          </div>
          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Sale End Date (Optional)
              </span>
            </label>
            <input
              type="datetime-local"
              className="input input-sm input-bordered w-full"
              {...register("saleEndDate")}
            />
            {errors.saleEndDate && (
              <p className="text-error text-xs mt-1">
                {errors.saleEndDate.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingSection;
