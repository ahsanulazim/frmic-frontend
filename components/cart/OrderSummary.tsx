"use client";

import { LuBanknote, LuLock } from "react-icons/lu";

interface OrderSummaryProps {
  totalItems: number;
  subtotal: number;
  shippingFee: number;
  taxes: number;
  couponDiscount: number;
  total: number;
  hasFreeShipping: boolean;
  isDistrictSelected?: boolean;
  matchedZoneName?: string | null;
  estimatedDays?: string;
  isSubmitting: boolean;
}

const PriceAmount = ({ amount }: { amount: number }) => (
  <>
    <span className="font-hind-siliguri">৳</span>
    {amount.toLocaleString()}
  </>
);

const OrderSummary = ({
  totalItems,
  subtotal,
  shippingFee,
  taxes,
  couponDiscount,
  total,
  hasFreeShipping,
  isDistrictSelected = true,
  matchedZoneName,
  estimatedDays,
  isSubmitting,
}: OrderSummaryProps) => {
  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-24">
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold pb-4 border-b border-base-300">
          Order Summary
        </h2>

        <div className="space-y-3.5 py-5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-base-content/70">Items</span>
            <span className="font-medium">{totalItems}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-base-content/70">Sub Total</span>
            <span className="font-medium">
              <PriceAmount amount={subtotal} />
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-base-content/70">Shipping</span>
              {!hasFreeShipping &&
                isDistrictSelected &&
                (matchedZoneName || estimatedDays) && (
                  <p className="text-[11px] text-base-content/50">
                    {[matchedZoneName, estimatedDays]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                )}
            </div>
            <span className="font-medium">
              {hasFreeShipping ? (
                <span className="text-success">Free</span>
              ) : !isDistrictSelected ? (
                <span className="text-base-content/60 text-xs">
                  Select district
                </span>
              ) : (
                <PriceAmount amount={shippingFee} />
              )}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-base-content/70">Taxes</span>
            <span className="font-medium">
              <PriceAmount amount={taxes} />
            </span>
          </div>

          {couponDiscount > 0 && (
            <div className="flex items-center justify-between text-success">
              <span>Coupon Discount</span>
              <span className="font-medium">
                -<PriceAmount amount={couponDiscount} />
              </span>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-base-300 flex items-center justify-between font-bold text-base">
          <span>Total</span>
          <span className="text-lg">
            <PriceAmount amount={total} />
          </span>
        </div>

        {/* Cash on Delivery Notice */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-base-300 bg-base-200/50 p-3.5 text-xs">
          <LuBanknote className="size-4 shrink-0 text-brand-primary mt-0.5" />
          <div>
            <p className="font-semibold text-base-content">Cash on Delivery</p>
            <p className="text-base-content/70 mt-0.5">
              Pay with cash when your order is delivered.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`btn ${isSubmitting ? "" : "btn-brand-primary"} w-full rounded-full mt-5 h-12`}
        >
          {isSubmitting ? (
            <>
              <span className="loading loading-spinner loading-sm" />
              Confirming Order...
            </>
          ) : (
            "Confirm Order"
          )}
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-base-content/60">
          <LuLock className="size-3" />
          Your personal data is used only to process this order.
        </p>
      </div>
    </aside>
  );
};

export default OrderSummary;
