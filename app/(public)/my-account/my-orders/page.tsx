"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { LuChevronDown, LuChevronUp, LuPackage, LuTruck } from "react-icons/lu";
import { getMyOrders } from "@/api/orders";

const MyOrders = () => {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-orders"],
    queryFn: getMyOrders,
  });

  const orders = data?.orders ?? [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-28 w-full rounded-box" />
        <div className="skeleton h-28 w-full rounded-box" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-base-100 p-6 rounded-box text-center text-error text-sm">
        Failed to load your orders. Please try again.
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-base-100 p-8 rounded-box text-center space-y-2">
        <LuPackage className="size-8 mx-auto opacity-40" />
        <p className="font-medium">No orders yet</p>
        <p className="text-sm opacity-60">
          Your placed orders and live courier tracking will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">My Orders</h2>

      {orders.map((order) => {
        const isExpanded = expandedOrderId === order._id;
        return (
          <div
            key={order._id}
            className="bg-base-100 border border-base-200 rounded-box p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">{order.orderNumber}</div>
                <div className="text-xs opacity-60">
                  {moment(order.createdAt).format("DD MMM YYYY, hh:mm A")} •{" "}
                  {order.totalItems} item(s)
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-sm badge-outline capitalize">
                  {order.orderStatus}
                </span>
                {order.courier?.status ? (
                  <span className="badge badge-sm badge-primary gap-1 capitalize">
                    <LuTruck className="size-3" />
                    {order.courier.status.replace(/_/g, " ")}
                  </span>
                ) : null}
                <span className="font-bold text-sm">
                  ৳{order.total.toLocaleString()}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs rounded-full gap-1"
                  onClick={() =>
                    setExpandedOrderId(isExpanded ? null : order._id)
                  }
                >
                  {isExpanded ? (
                    <>
                      Hide <LuChevronUp className="size-3.5" />
                    </>
                  ) : (
                    <>
                      Track <LuChevronDown className="size-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {isExpanded ? (
              <div className="pt-3 border-t border-base-200 space-y-3 text-sm">
                {order.courier?.trackingCode ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-base-200/50 px-3 py-2 rounded-lg text-xs">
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
                  <p className="text-xs opacity-60">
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
                          className="text-xs border-l-2 border-primary/50 pl-3 py-0.5"
                        >
                          <div className="font-semibold capitalize">
                            {step.status.replace(/_/g, " ")}
                          </div>
                          {step.message ? (
                            <div className="opacity-75">{step.message}</div>
                          ) : null}
                          <div className="opacity-50 text-[11px]">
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
        );
      })}
    </div>
  );
};

export default MyOrders;
