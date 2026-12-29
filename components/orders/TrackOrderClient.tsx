"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { isAxiosError } from "axios";
import {
  LuCheck,
  LuCircleX,
  LuClipboardCheck,
  LuClipboardList,
  LuPackage,
  LuPackageCheck,
  LuRotateCcw,
  LuTruck,
} from "react-icons/lu";
import {
  trackOrder,
  type OrderStatus,
  type OrderStatusTimestamps,
  type TrackedOrder,
} from "@/api/orders";

const TRACKING_STEPS: Array<{
  key: Exclude<OrderStatus, "cancelled">;
  label: string;
  timestampKey: keyof OrderStatusTimestamps;
  icon: typeof LuClipboardList;
}> = [
  {
    key: "order_placed",
    label: "Order Placed",
    timestampKey: "orderPlacedAt",
    icon: LuClipboardList,
  },
  {
    key: "accepted",
    label: "Accepted",
    timestampKey: "acceptedAt",
    icon: LuClipboardCheck,
  },
  {
    key: "in_progress",
    label: "In Progress",
    timestampKey: "inProgressAt",
    icon: LuPackage,
  },
  {
    key: "on_the_way",
    label: "On the Way",
    timestampKey: "onTheWayAt",
    icon: LuTruck,
  },
  {
    key: "delivered",
    label: "Delivered",
    timestampKey: "deliveredAt",
    icon: LuPackageCheck,
  },
];

const formatStepTimestamp = (isoDate?: string) => {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return {
    date: date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
};

const formatItemSubtitle = (
  variantOptions?: Record<string, string>,
  quantity?: number,
) => {
  const parts: string[] = [];
  if (variantOptions) {
    for (const value of Object.values(variantOptions)) {
      if (value) parts.push(value);
    }
  }
  if (quantity) {
    parts.push(`Qty: ${quantity}`);
  }
  return parts.join(" • ");
};

const TrackOrderClient = () => {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId") || "";

  const [orderId, setOrderId] = useState(initialOrderId);
  const [contact, setContact] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanOrderId = orderId.trim();
    const cleanContact = contact.trim();

    if (!cleanOrderId || !cleanContact) {
      setErrorMessage(
        "Please enter both your Order ID and Email or Phone Number.",
      );
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await trackOrder({
        orderId: cleanOrderId,
        contact: cleanContact,
      });
      setTrackedOrder(data.order);
    } catch (err) {
      const serverMsg = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      setErrorMessage(
        serverMsg ||
          "We couldn't find an order matching those details. Please check and try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setTrackedOrder(null);
    setErrorMessage(null);
  };

  const activeStepIndex = trackedOrder
    ? TRACKING_STEPS.findIndex((step) => step.key === trackedOrder.orderStatus)
    : -1;

  return (
    <div data-theme="light" className="min-h-[75vh] bg-base-300">
      {/* Page Header */}
      <section className="bg-[#faf7f5] border-b border-base-200">
        <div className="max-w-360 mx-auto px-5 pt-28 pb-10 text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Track Your Order
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="text-xs sm:text-sm text-base-content/65 flex items-center justify-center gap-1.5"
          >
            <Link
              href="/"
              className="hover:text-brand-primary transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <span className="text-base-content font-medium">
              Track Your Order
            </span>
          </nav>
        </div>
      </section>

      <section className="max-w-360 mx-auto px-5 py-12 sm:py-16">
        {!trackedOrder ? (
          <div className="max-w-4xl mx-auto">
            <p className="text-sm sm:text-base text-base-content/80 leading-relaxed mb-8">
              To track your order please enter your Order ID in the box below
              and press the &ldquo;Track Order&rdquo; button. This was given to
              you on your receipt and in the confirmation email you should have
              received.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div>
                <label
                  htmlFor="track-order-id"
                  className="block text-sm font-medium text-base-content mb-2"
                >
                  Order ID <span className="text-brand-primary">*</span>
                </label>
                <input
                  id="track-order-id"
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="Enter Your Order ID (e.g. FRM-7K9P2X)"
                  className="input input-bordered w-full rounded-full h-12 px-5 text-sm focus:outline-none focus:border-brand-primary"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="track-order-contact"
                  className="block text-sm font-medium text-base-content mb-2"
                >
                  Email or Phone Number{" "}
                  <span className="text-brand-primary">*</span>
                </label>
                <input
                  id="track-order-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Enter Email Address or Phone Number"
                  className="input input-bordered w-full rounded-full h-12 px-5 text-sm focus:outline-none focus:border-brand-primary"
                  required
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
                >
                  {errorMessage}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-brand-primary rounded-full px-8 h-11 font-medium"
                >
                  {isLoading ? (
                    <>
                      <span className="loading loading-spinner loading-xs" />
                      Tracking...
                    </>
                  ) : (
                    "Track Order"
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Order Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-base-content">
                  Order Status
                </h2>
                <p className="text-sm text-base-content/75 mt-0.5">
                  Order ID :{" "}
                  <span className="font-semibold text-base-content">
                    #{trackedOrder.orderNumber}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="btn btn-sm rounded-full hover:border-brand-primary hover:bg-brand-primary hover:text-white"
              >
                <LuRotateCcw />
                Track Another Order
              </button>
            </div>

            {/* Order Timeline or Cancelled Card */}
            {trackedOrder.orderStatus === "cancelled" ? (
              <div className="rounded-2xl border border-error/30 bg-error/5 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-error/15 text-error flex items-center justify-center shrink-0">
                  <LuCircleX className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-error">
                    Order Cancelled
                  </h3>
                  <p className="text-sm text-base-content/75">
                    This order has been cancelled.
                    {trackedOrder.statusTimestamps?.cancelledAt && (
                      <>
                        {" "}
                        Updated on{" "}
                        <span className="font-medium text-base-content">
                          {
                            formatStepTimestamp(
                              trackedOrder.statusTimestamps.cancelledAt,
                            )?.date
                          }{" "}
                          at{" "}
                          {
                            formatStepTimestamp(
                              trackedOrder.statusTimestamps.cancelledAt,
                            )?.time
                          }
                        </span>
                        .
                      </>
                    )}
                  </p>
                  {trackedOrder.courier?.trackingMessage && (
                    <p className="text-xs text-base-content/65">
                      Courier note: {trackedOrder.courier.trackingMessage}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-base-200 bg-base-100 p-6 sm:p-8 space-y-6">
                {/* 5-Step Progress Timeline */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-0 relative">
                  {TRACKING_STEPS.map((step, index) => {
                    const Icon = step.icon;
                    const isCompleted = activeStepIndex >= index;
                    const isNextRunning =
                      activeStepIndex >= 0 &&
                      activeStepIndex < TRACKING_STEPS.length - 1 &&
                      index === activeStepIndex + 1;
                    const isLineFilled = activeStepIndex > index;
                    const isLineRunning =
                      activeStepIndex >= 0 &&
                      activeStepIndex < TRACKING_STEPS.length - 1 &&
                      index === activeStepIndex;
                    const rawTimestamp =
                      trackedOrder.statusTimestamps?.[step.timestampKey] ||
                      (step.key === "order_placed"
                        ? trackedOrder.createdAt
                        : undefined);
                    const formatted = isCompleted
                      ? formatStepTimestamp(rawTimestamp)
                      : null;

                    return (
                      <div
                        key={step.key}
                        className="relative flex md:flex-col items-center md:text-center gap-4 md:gap-0"
                      >
                        {/* Mobile Vertical Connector Line */}
                        {index < TRACKING_STEPS.length - 1 && (
                          <div
                            aria-hidden="true"
                            className={`md:hidden absolute left-[10px] top-1/2 w-1 h-[calc(100%+1.5rem)] overflow-hidden ${
                              isLineFilled
                                ? "bg-brand-primary"
                                : isLineRunning
                                  ? "bg-brand-primary/20"
                                  : "bg-base-200"
                            }`}
                          >
                            {isLineRunning && (
                              <span className="block w-full h-1/2 rounded-full bg-brand-primary animate-track-flow-y" />
                            )}
                          </div>
                        )}

                        {/* Icon + Label */}
                        <div className="order-2 md:order-1 flex md:flex-col items-center gap-3 md:gap-0 flex-1 md:flex-none min-w-0">
                          <div
                            className={`relative w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                              isCompleted
                                ? "bg-brand-secondary/20 text-brand-primary"
                                : isNextRunning
                                  ? "bg-brand-primary/10 text-brand-primary ring-2 ring-brand-primary/25"
                                  : "bg-base-200/60 text-base-content/40"
                            }`}
                          >
                            {isNextRunning && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 rounded-full bg-brand-primary/20 animate-ping"
                              />
                            )}
                            <Icon className="w-5 h-5 relative z-10" />
                          </div>
                          <span
                            className={`md:mt-1.5 text-xs sm:text-sm font-medium ${
                              isCompleted
                                ? "text-base-content"
                                : isNextRunning
                                  ? "text-brand-primary font-semibold"
                                  : "text-base-content/45"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>

                        {/* Checkmark Node + Desktop Horizontal Connector Line */}
                        <div className="order-1 md:order-2 relative md:w-full flex items-center justify-center md:mt-2.5 shrink-0">
                          {index < TRACKING_STEPS.length - 1 && (
                            <div
                              aria-hidden="true"
                              className={`hidden md:block absolute top-1/2 -translate-y-1/2 left-1/2 w-full h-1 overflow-hidden ${
                                isLineFilled
                                  ? "bg-brand-primary"
                                  : isLineRunning
                                    ? "bg-brand-primary/20"
                                    : "bg-base-200"
                              }`}
                            >
                              {isLineRunning && (
                                <span className="block h-full w-1/2 rounded-full bg-brand-primary animate-track-flow" />
                              )}
                            </div>
                          )}

                          <div
                            className={`relative z-10 w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                              isCompleted
                                ? "bg-brand-primary text-white"
                                : isNextRunning
                                  ? "bg-base-100 border-2 border-brand-primary text-brand-primary"
                                  : "bg-base-200 text-base-content/30"
                            }`}
                          >
                            {isNextRunning ? (
                              <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
                            ) : (
                              <LuCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                            )}
                          </div>
                        </div>

                        {/* Timestamp */}
                        <div className="order-3 md:mt-3 text-xs leading-tight min-h-8 flex flex-col justify-center text-right md:text-center shrink-0">
                          {formatted ? (
                            <>
                              <span className="font-medium text-base-content">
                                {formatted.date}
                              </span>
                              <span className="text-base-content/65">
                                {formatted.time}
                              </span>
                            </>
                          ) : isNextRunning ? (
                            <span className="font-medium text-brand-primary animate-pulse">
                              In Progress...
                            </span>
                          ) : (
                            <span className="text-base-content/40">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Courier Info Bar (if booked with Steadfast) */}
                {(trackedOrder.courier?.trackingCode ||
                  trackedOrder.courier?.trackingMessage) && (
                  <div className="pt-4 border-t border-base-200 flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/75">
                    {trackedOrder.courier.trackingCode && (
                      <span>
                        Courier Tracking Code:{" "}
                        <strong className="text-base-content font-semibold">
                          {trackedOrder.courier.trackingCode}
                        </strong>
                      </span>
                    )}
                    {trackedOrder.courier.trackingMessage && (
                      <span>{trackedOrder.courier.trackingMessage}</span>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Products Card */}
            <div className="rounded-2xl border border-base-200 bg-base-100 p-6 sm:p-8">
              <h3 className="text-base sm:text-lg font-semibold text-base-content mb-4">
                Products
              </h3>

              <div className="divide-y divide-base-200">
                {trackedOrder.items.map((item, idx) => {
                  const subtitle = formatItemSubtitle(
                    item.variantOptions,
                    item.quantity,
                  );

                  return (
                    <div
                      key={`${item.productId}-${item.variantId || idx}`}
                      className="py-4 first:pt-1 last:pb-1 flex items-center gap-4"
                    >
                      <div className="relative w-14 h-14 rounded-lg bg-base-200/50 border border-base-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <LuPackage className="w-6 h-6 text-base-content/40" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-medium text-sm sm:text-base text-base-content truncate">
                          {item.title}
                        </p>
                        {subtitle && (
                          <p className="text-xs sm:text-sm text-base-content/60 mt-0.5">
                            {subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default TrackOrderClient;
