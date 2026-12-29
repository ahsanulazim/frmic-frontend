"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LuTrash2, LuTruck, LuX } from "react-icons/lu";
import { toast } from "sonner";
import { bulkBookOrdersWithSteadfast } from "@/api/courier";
import {
  bulkUpdateOrders,
  type OrderStatus,
  type PaymentStatus,
} from "@/api/orders";

interface OrdersBulkBarProps {
  selectedIds: string[];
  onClearSelection: () => void;
  onRequestBulkDelete: () => void;
}

const OrdersBulkBar = ({
  selectedIds,
  onClearSelection,
  onRequestBulkDelete,
}: OrdersBulkBarProps) => {
  const queryClient = useQueryClient();
  const [bulkOrderStatus, setBulkOrderStatus] = useState<OrderStatus | "">("");
  const [bulkPaymentStatus, setBulkPaymentStatus] = useState<
    PaymentStatus | ""
  >("");

  const bulkUpdateMutation = useMutation({
    mutationFn: (payload: {
      orderStatus?: OrderStatus;
      paymentStatus?: PaymentStatus;
    }) =>
      bulkUpdateOrders({
        ids: selectedIds,
        ...payload,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Selected orders updated");
      setBulkOrderStatus("");
      setBulkPaymentStatus("");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update selected orders";
      toast.error(message);
    },
  });

  const bulkBookMutation = useMutation({
    mutationFn: () => bulkBookOrdersWithSteadfast({ orderIds: selectedIds }),
    onSuccess: (res) => {
      toast.success(res.message || "Booked selected orders with Steadfast");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      onClearSelection();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to bulk book orders",
      );
    },
  });

  if (selectedIds.length === 0) return null;

  const isBusy = bulkUpdateMutation.isPending || bulkBookMutation.isPending;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl">
      <div className="bg-base-100 border border-base-300 shadow-2xl rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="badge badge-primary font-semibold">
            {selectedIds.length} selected
          </span>
          <button
            type="button"
            onClick={onClearSelection}
            disabled={isBusy}
            className="btn btn-ghost btn-xs rounded-full gap-1"
          >
            <LuX /> Clear
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Bulk update payment status"
            className="select select-sm rounded-full w-44"
            value={bulkPaymentStatus}
            disabled={isBusy}
            onChange={(e) => {
              const value = e.target.value as PaymentStatus | "";
              setBulkPaymentStatus(value);
              if (value) {
                bulkUpdateMutation.mutate({ paymentStatus: value });
              }
            }}
          >
            <option value="">Set Payment Status...</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>

          <select
            aria-label="Bulk update shipping/order status"
            className="select select-sm rounded-full w-48"
            value={bulkOrderStatus}
            disabled={isBusy}
            onChange={(e) => {
              const value = e.target.value as OrderStatus | "";
              setBulkOrderStatus(value);
              if (value) {
                bulkUpdateMutation.mutate({ orderStatus: value });
              }
            }}
          >
            <option value="">Set Order Status...</option>
            <option value="order_placed">Order Placed</option>
            <option value="accepted">Accepted</option>
            <option value="in_progress">In Progress</option>
            <option value="on_the_way">On the Way</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            className="btn btn-primary btn-sm rounded-full gap-1.5"
            disabled={isBusy}
            onClick={() => bulkBookMutation.mutate()}
          >
            <LuTruck /> Send to Steadfast
          </button>

          <button
            type="button"
            className="btn btn-error btn-sm rounded-full gap-1.5"
            disabled={isBusy}
            onClick={onRequestBulkDelete}
          >
            <LuTrash2 /> Delete Selected
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrdersBulkBar;
