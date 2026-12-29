"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { LuChevronDown, LuChevronUp, LuPackage, LuTruck } from "react-icons/lu";
import { toast } from "sonner";
import { getMyOrders, type OrderStatus } from "@/api/orders";

type SortFilterOption = "all" | "oldest" | OrderStatus;

const STATUS_META: Record<
  OrderStatus,
  { label: string; message: string; badgeClass: string }
> = {
  order_placed: {
    label: "Order Placed",
    message: "Your Order has been placed and is awaiting confirmation",
    badgeClass: "border-warning text-warning bg-warning/10",
  },
  accepted: {
    label: "Accepted",
    message: "Your Order has been Accepted",
    badgeClass:
      "border-brand-secondary text-brand-primary bg-brand-secondary/15",
  },
  in_progress: {
    label: "In Progress",
    message: "Your Order is being prepared",
    badgeClass: "border-info text-info bg-info/10",
  },
  on_the_way: {
    label: "On the Way",
    message: "Your Order is on the way",
    badgeClass: "border-primary text-primary bg-primary/10",
  },
  delivered: {
    label: "Delivered",
    message: "Your Order has been Delivered",
    badgeClass: "border-success text-success bg-success/10",
  },
  cancelled: {
    label: "Cancelled",
    message: "Your Order has been Cancelled",
    badgeClass: "border-error text-error bg-error/10",
  },
};

const formatPaymentMethod = (method: string) =>
  method
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const MyOrders = () => {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [sortFilter, setSortFilter] = useState<SortFilterOption>("all");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-orders"],
    queryFn: getMyOrders,
  });

  const orders = data?.orders ?? [];

  const filteredOrders = useMemo(() => {
    if (sortFilter === "all") return orders;
    if (sortFilter === "oldest") {
      return [...orders].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
    }
    return orders.filter((order) => order.orderStatus === sortFilter);
  }, [orders, sortFilter]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="skeleton h-6 w-28" />
          <div className="skeleton h-9 w-36 rounded-full" />
        </div>
        <div className="skeleton h-64 w-full rounded-2xl" />
        <div className="skeleton h-52 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-base-100 border border-base-200 p-6 rounded-2xl text-center text-error text-sm">
        Failed to load your orders. Please try again.
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-base-100 border border-base-200 p-10 rounded-2xl text-center space-y-2">
        <LuPackage className="size-10 mx-auto text-base-content/35" />
        <p className="font-semibold text-base">No orders yet</p>
        <p className="text-sm text-base-content/60">
          Your placed orders and live courier tracking will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Row: Orders count & Sort/Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-base-content">
          Orders ({filteredOrders.length})
        </h2>

        <label className="flex items-center gap-2.5 text-sm">
          <span className="text-base-content/70">Sort by :</span>
          <select
            aria-label="Sort or filter orders"
            value={sortFilter}
            onChange={(e) => setSortFilter(e.target.value as SortFilterOption)}
            className="select select-sm rounded-full border-base-300 bg-base-100 pr-8 font-medium focus:outline-none focus:border-brand-primary"
          >
            <option value="all">All</option>
            <option value="oldest">Oldest First</option>
            <option value="order_placed">Order Placed</option>
            <option value="accepted">Accepted</option>
            <option value="in_progress">In Progress</option>
            <option value="on_the_way">On the Way</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-base-100 border border-base-200 p-8 rounded-2xl text-center space-y-1.5">
          <p className="font-medium">No matching orders</p>
          <p className="text-sm text-base-content/60">
            Try switching the filter back to All to see your orders.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order._id;
            const statusMeta = STATUS_META[order.orderStatus] ?? {
              label: order.orderStatus,
              message: `Order status: ${order.orderStatus}`,
              badgeClass: "border-base-300 text-base-content bg-base-200/50",
            };
            const isDelivered = order.orderStatus === "delivered";
            const isCancelled = order.orderStatus === "cancelled";

            return (
              <article
                key={order._id}
                className="rounded-2xl border border-base-200 bg-base-100 overflow-hidden shadow-xs"
              >
                {/* Top Summary Bar */}
                <dl className="bg-brand-secondary text-black px-5 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  <div className="min-w-0">
                    <dt className="text-xs text-black/70 font-medium">
                      Order ID
                    </dt>
                    <dd className="font-semibold truncate mt-0.5">
                      #{order.orderNumber}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs text-black/70 font-medium">
                      Total Payment
                    </dt>
                    <dd className="font-semibold mt-0.5">
                      <span className="font-hind-siliguri">৳</span>
                      {order.total.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs text-black/70 font-medium">
                      Payment Method
                    </dt>
                    <dd className="font-semibold truncate mt-0.5">
                      {formatPaymentMethod(order.paymentMethod)}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs text-black/70 font-medium truncate">
                      {isDelivered ? "Delivered Date" : "Order Date"}
                    </dt>
                    <dd className="font-semibold truncate mt-0.5">
                      {moment(
                        isDelivered ? order.updatedAt : order.createdAt,
                      ).format("DD MMMM YYYY")}
                    </dd>
                  </div>
                </dl>

                {/* Order Items */}
                <div className="divide-y divide-base-200 px-5">
                  {order.items.map((item, idx) => {
                    const variantLabel = item.variantOptions
                      ? Object.entries(item.variantOptions)
                          .map(([key, val]) => `${key}: ${val}`)
                          .join(" • ")
                      : "";

                    return (
                      <div
                        key={`${order._id}-${item.productId}-${item.variantId ?? idx}`}
                        className="py-4 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-14 h-14 rounded-xl border border-base-200 bg-base-200/40 overflow-hidden shrink-0 flex items-center justify-center">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <LuPackage className="size-6 text-base-content/35" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm sm:text-base text-base-content truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-base-content/60 mt-0.5 truncate">
                              {variantLabel ? `${variantLabel} • ` : ""}
                              Qty: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <div className="text-sm font-semibold text-base-content shrink-0">
                          <span className="font-hind-siliguri">৳</span>
                          {item.lineTotal.toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Status & Action Footer */}
                <div className="px-5 pb-5 pt-4 border-t border-base-200 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium border ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                    <span className="text-sm text-base-content/85">
                      {statusMeta.message}
                    </span>
                    {order.courier?.status ? (
                      <span className="badge badge-sm badge-ghost gap-1 capitalize ml-auto">
                        <LuTruck className="size-3" />
                        {order.courier.status.replace(/_/g, " ")}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {isDelivered ? (
                        <button
                          type="button"
                          onClick={() =>
                            toast.info("Review feature is coming soon.")
                          }
                          className="btn btn-sm sm:btn-md btn-brand-primary rounded-full px-5 font-medium"
                        >
                          Add Review
                        </button>
                      ) : !isCancelled ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderId(isExpanded ? null : order._id)
                          }
                          className="btn btn-sm sm:btn-md btn-brand-primary rounded-full px-5 font-medium gap-1.5"
                        >
                          <span>Track Order</span>
                          {isExpanded ? (
                            <LuChevronUp className="size-4" />
                          ) : (
                            <LuChevronDown className="size-4" />
                          )}
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={() =>
                          toast.info("Invoice download will be available soon.")
                        }
                        className="btn btn-sm sm:btn-md btn-outline border-base-300 text-base-content hover:bg-base-200 hover:border-base-300 rounded-full px-5 font-medium shadow-none"
                      >
                        Invoice
                      </button>
                    </div>
                  </div>

                  {/* Expandable Courier Tracking Details */}
                  {isExpanded ? (
                    <div className="pt-3 border-t border-base-200 space-y-3 text-sm">
                      {order.courier?.trackingCode ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-base-200/60 px-3.5 py-2.5 rounded-xl text-xs">
                          <span>
                            Courier: <strong>Steadfast</strong>
                          </span>
                          <span>
                            Tracking Code:{" "}
                            <strong className="font-mono">
                              {order.courier.trackingCode}
                            </strong>
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-base-content/60">
                          Parcel has not been handed over to courier yet.
                        </p>
                      )}

                      {order.courier?.trackingHistory &&
                      order.courier.trackingHistory.length > 0 ? (
                        <ul className="space-y-2 pl-1">
                          {[...order.courier.trackingHistory]
                            .reverse()
                            .map((step, idx) => (
                              <li
                                key={`${step.updatedAt}-${idx}`}
                                className="text-xs border-l-2 border-brand-primary/60 pl-3 py-0.5"
                              >
                                <div className="font-semibold capitalize">
                                  {step.status.replace(/_/g, " ")}
                                </div>
                                {step.message ? (
                                  <div className="text-base-content/75">
                                    {step.message}
                                  </div>
                                ) : null}
                                <div className="text-base-content/50 text-[11px]">
                                  {moment(step.updatedAt).format(
                                    "DD MMM YYYY, hh:mm A",
                                  )}
                                </div>
                              </li>
                            ))}
                        </ul>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
