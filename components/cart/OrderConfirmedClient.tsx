"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LuCheck, LuPackageCheck, LuShoppingBag } from "react-icons/lu";
import { useAuth } from "@/context/AuthProvider";
import { trackMetaEvent } from "@/lib/metaPixel";
import type { ConfirmedOrder } from "@/types/types";

type ConfirmedOrderWithMeta = ConfirmedOrder & { metaEventId?: string };

export const LATEST_CONFIRMED_ORDER_KEY = "framic_latest_confirmed_order";

const formatCurrency = (amount: number) => {
  return Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatPaymentMethod = (method?: string) => {
  if (!method) return "Cash on Delivery";
  if (method === "cash_on_delivery") return "Cash on Delivery";
  return method
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatOrderDate = (dateString?: string) => {
  const date = dateString ? new Date(dateString) : new Date();
  if (Number.isNaN(date.getTime())) return "Today";
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const OrderConfirmedClient = () => {
  const { user } = useAuth();
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LATEST_CONFIRMED_ORDER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ConfirmedOrderWithMeta;
        if (parsed && parsed.orderNumber && Array.isArray(parsed.items)) {
          setOrder(parsed);

          const trackedKey = `meta_purchase_tracked_${parsed.orderNumber}`;
          if (!sessionStorage.getItem(trackedKey)) {
            sessionStorage.setItem(trackedKey, "1");
            trackMetaEvent(
              "Purchase",
              {
                currency: "BDT",
                value: parsed.total,
                content_type: "product",
                order_id: parsed.orderNumber,
                num_items: parsed.totalItems,
                content_ids: parsed.items.map((item) => item.productId),
                contents: parsed.items.map((item) => ({
                  id: item.productId,
                  quantity: item.quantity,
                  item_price: item.unitPrice,
                })),
              },
              {
                eventId: parsed.metaEventId || `purchase_${parsed.orderNumber}`,
                sendCapi: false,
              },
            );
          }
        }
      }
    } catch {
      // Ignore malformed sessionStorage data
    } finally {
      setIsLoaded(true);
    }
  }, []);

  return (
    <div className="min-h-[75vh]" data-theme="light">
      {/* Page Header Banner */}
      <section className="relative overflow-hidden bg-base-200/80 border-b border-base-300">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, color-mix(in oklab, currentColor 14%, transparent) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative max-w-360 mx-auto px-5 pb-10 pt-25 text-center">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Order Completed
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="mt-2 flex items-center justify-center gap-2 text-xs sm:text-sm text-base-content/70"
          >
            <Link
              href="/"
              className="hover:text-brand-primary transition-colors"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-base-content font-medium">
              Order Completed
            </span>
          </nav>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-5 py-10 sm:py-14">
        {!isLoaded ? (
          <div className="space-y-6 animate-pulse">
            <div className="flex flex-col items-center gap-3">
              <div className="size-14 rounded-full bg-base-300" />
              <div className="h-7 w-64 rounded bg-base-300" />
              <div className="h-4 w-52 rounded bg-base-200" />
            </div>
            <div className="h-24 w-full rounded-2xl bg-base-200" />
            <div className="h-80 w-full rounded-2xl bg-base-200" />
          </div>
        ) : !order ? (
          <div className="max-w-md mx-auto text-center py-14 px-6 rounded-2xl border border-base-300 bg-base-100 shadow-sm">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-base-200 text-base-content/50">
              <LuShoppingBag className="size-8" />
            </div>
            <h2 className="text-xl font-bold">No Recent Order Found</h2>
            <p className="mt-2 text-sm text-base-content/70">
              It looks like you haven&apos;t placed an order in this session yet.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/frames"
                className="btn btn-brand-primary rounded-full px-7"
              >
                Continue Shopping
              </Link>
              {user && (
                <Link
                  href="/my-account/my-orders"
                  className="btn btn-outline rounded-full px-7"
                >
                  View My Orders
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Confirmation Status Hero */}
            <div className="text-center">
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-brand-secondary text-base-content shadow-sm">
                <LuCheck className="size-7 stroke-[2.75]" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-base-content">
                Your order is completed!
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-base-content/65">
                Thank you. Your order has been received.
              </p>
            </div>

            {/* Brand-Themed Order Meta Bar */}
            <div className="rounded-2xl bg-brand-secondary text-base-content px-6 py-5 sm:px-8 sm:py-6 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-black/15">
                <div className="sm:pr-6">
                  <p className="text-xs font-medium text-base-content/70">
                    Order ID
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-bold tracking-tight">
                    #{order.orderNumber}
                  </p>
                </div>

                <div className="sm:px-6">
                  <p className="text-xs font-medium text-base-content/70">
                    Payment Method
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-bold">
                    {formatPaymentMethod(order.paymentMethod)}
                  </p>
                </div>

                <div className="sm:pl-6">
                  <p className="text-xs font-medium text-base-content/70">
                    Order Date
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-bold">
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Order Details Card */}
            <div className="rounded-2xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-base-300">
                <h3 className="text-base sm:text-lg font-bold text-base-content">
                  Order Details
                </h3>
              </div>

              <div className="p-6">
                {/* Table Header */}
                <div className="flex items-center justify-between pb-3 text-sm font-semibold text-base-content/80">
                  <span>Products</span>
                  <span>Sub Total</span>
                </div>

                {/* Product List */}
                <div className="divide-y divide-base-200 border-b border-base-300">
                  {order.items.map((item, idx) => {
                    const variantText = item.variantOptions
                      ? Object.values(item.variantOptions).filter(Boolean).join(" / ")
                      : "";
                    const subtitle = [
                      variantText,
                      `Qty: ${item.quantity}`,
                    ]
                      .filter(Boolean)
                      .join(" • ");

                    return (
                      <div
                        key={`${item.productId}-${item.variantId || idx}`}
                        className="flex items-center justify-between gap-4 py-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="relative size-14 sm:size-16 shrink-0 rounded-xl bg-base-200 border border-base-300/60 overflow-hidden flex items-center justify-center">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <LuPackageCheck className="size-6 text-base-content/40" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-semibold text-base-content truncate">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs sm:text-sm text-base-content/60 truncate">
                              {subtitle}
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 text-sm sm:text-base font-semibold text-base-content">
                          <span className="font-hind-siliguri">৳</span>
                          {formatCurrency(item.lineTotal)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Totals Breakdown */}
                <div className="space-y-3 py-4 border-b border-base-300 text-sm">
                  <div className="flex items-center justify-between text-base-content/80">
                    <span className="font-medium text-base-content">
                      Shipping
                    </span>
                    <span className="font-medium">
                      <span className="font-hind-siliguri">৳</span>
                      {formatCurrency(order.shippingFee)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-base-content/80">
                    <span className="font-medium text-base-content">Taxes</span>
                    <span className="font-medium">
                      <span className="font-hind-siliguri">৳</span>
                      {formatCurrency(order.taxes)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-base-content/80">
                    <span className="font-medium text-base-content">
                      Coupon Discount
                    </span>
                    <span className="font-medium">
                      {order.couponDiscount > 0 ? "-" : ""}
                      <span className="font-hind-siliguri">৳</span>
                      {formatCurrency(order.couponDiscount)}
                    </span>
                  </div>
                </div>

                {/* Grand Total */}
                <div className="flex items-center justify-between pt-4 text-base sm:text-lg font-bold text-base-content">
                  <span>Total</span>
                  <span className="text-brand-primary">
                    <span className="font-hind-siliguri">৳</span>
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/frames"
                className="btn btn-brand-primary rounded-full px-8"
              >
                Continue Shopping
              </Link>
              {user && (
                <Link
                  href="/my-account/my-orders"
                  className="btn btn-outline rounded-full px-8"
                >
                  View My Orders
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default OrderConfirmedClient;
