"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { LuBox, LuPlus, LuTrash2, LuTruck, LuWand } from "react-icons/lu";
import type { ProductFormValues } from "@/schema/productSchema";
import { FaCircleExclamation } from "react-icons/fa6";

const InventoryShippingSection = () => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ProductFormValues>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "specifications",
  });

  const trackQuantity = watch("trackQuantity");
  const hasVariants = watch("hasVariants");
  const title = watch("title") || "";

  const generateSku = () => {
    const prefix =
      title
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 4) || "FRM";
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    setValue("sku", `${prefix}-${randomPart}`, { shouldDirty: true });
  };

  return (
    <div className="space-y-5">
      {/* Inventory & Shipping Card */}
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-4">
          <div className="flex items-center gap-2">
            <LuBox className="w-5 h-5 text-brand-primary" />
            <div>
              <h2 className="font-bold text-base">Inventory & Shipping</h2>
              <p className="text-xs opacity-70">
                SKU tracking, stock alerts, and parcel dimensions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-medium">SKU</span>
              </label>
              <div className="join w-full">
                <input
                  type="text"
                  placeholder="e.g. FRM-4092"
                  className="input input-sm input-bordered join-item w-full"
                  {...register("sku")}
                />
                <button
                  type="button"
                  onClick={generateSku}
                  className="btn btn-sm join-item"
                  title="Auto-generate SKU"
                >
                  <LuWand /> Auto
                </button>
              </div>
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-medium">
                  Barcode / GTIN (Optional)
                </span>
              </label>
              <input
                type="text"
                placeholder="ISBN, UPC, or EAN"
                className="input input-sm input-bordered w-full"
                {...register("barcode")}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="label cursor-pointer gap-2 py-0">
              <input
                type="checkbox"
                className="checkbox checkbox-sm checkbox-success"
                {...register("trackQuantity")}
              />
              <span className="label-text text-xs font-medium">
                Track Stock Quantity
              </span>
            </label>

            <label className="label cursor-pointer gap-2 py-0">
              <input
                type="checkbox"
                className="checkbox checkbox-sm checkbox-success"
                {...register("allowBackorder")}
              />
              <span className="label-text text-xs font-medium">
                Allow Backorder / Pre-order when out of stock
              </span>
            </label>
          </div>

          {trackQuantity && !hasVariants && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-medium">
                    Stock Quantity
                  </span>
                </label>
                <input
                  type="number"
                  min={0}
                  className="input input-sm input-bordered w-full"
                  {...register("stock", { valueAsNumber: true })}
                />
                {errors.stock && (
                  <p className="text-error text-xs mt-1">
                    {errors.stock.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-medium">
                    Low Stock Alert Threshold
                  </span>
                </label>
                <input
                  type="number"
                  min={0}
                  className="input input-sm input-bordered w-full"
                  {...register("lowStockThreshold", { valueAsNumber: true })}
                />
              </div>
            </div>
          )}

          {hasVariants && (
            <div className="alert alert-soft alert-info">
              <FaCircleExclamation /> Stock is managed individually per variant
              in the Variant Matrix above.
            </div>
          )}

          {/* Shipping */}
          <div className="pt-3 border-t border-base-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold opacity-80">
              <LuTruck className="w-4 h-4" /> Shipping & Packaging
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs">Weight (grams)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g. 650"
                  className="input input-sm input-bordered w-full"
                  {...register("weightGrams", {
                    setValueAs: (v) =>
                      v === "" || v === null || Number.isNaN(Number(v))
                        ? undefined
                        : Number(v),
                  })}
                />
              </div>
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs">Length (cm)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="L"
                  className="input input-sm input-bordered w-full"
                  {...register("dimensions.length", {
                    setValueAs: (v) =>
                      v === "" || v === null || Number.isNaN(Number(v))
                        ? undefined
                        : Number(v),
                  })}
                />
              </div>
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs">Width (cm)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="W"
                  className="input input-sm input-bordered w-full"
                  {...register("dimensions.width", {
                    setValueAs: (v) =>
                      v === "" || v === null || Number.isNaN(Number(v))
                        ? undefined
                        : Number(v),
                  })}
                />
              </div>
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs">Height (cm)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="H"
                  className="input input-sm input-bordered w-full"
                  {...register("dimensions.height", {
                    setValueAs: (v) =>
                      v === "" || v === null || Number.isNaN(Number(v))
                        ? undefined
                        : Number(v),
                  })}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="label cursor-pointer gap-2 py-0">
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm checkbox-success"
                  {...register("freeShipping")}
                />
                <span className="label-text text-xs font-medium">
                  Eligible for Free Shipping
                </span>
              </label>

              <label className="label cursor-pointer gap-2 py-0">
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm checkbox-success"
                  {...register("isFragile")}
                />
                <span className="label-text text-xs font-medium">
                  Fragile Item (Bubble Wrap / Special Packaging)
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Specifications Card */}
      <div className="card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base">Product Specifications</h2>
              <p className="text-xs opacity-70">
                Key-value attributes like Paper GSM, Glass Type, or Orientation
              </p>
            </div>
            <button
              type="button"
              onClick={() => append({ key: "", value: "" })}
              className="btn btn-sm btn-brand-primary"
            >
              <LuPlus /> Add Spec
            </button>
          </div>

          {fields.length === 0 ? (
            <p className="text-xs opacity-60">
              No specifications added yet. Click &quot;Add Spec&quot; to add
              technical details.
            </p>
          ) : (
            <div className="space-y-2">
              {fields.map((field, idx) => (
                <div key={field.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Paper Quality"
                    className="input input-sm input-bordered flex-1"
                    {...register(`specifications.${idx}.key`)}
                  />
                  <input
                    type="text"
                    placeholder="e.g. 300 GSM Matte Art Paper"
                    className="input input-sm input-bordered flex-1"
                    {...register(`specifications.${idx}.value`)}
                  />
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    className="btn btn-sm btn-ghost text-error"
                  >
                    <LuTrash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryShippingSection;
