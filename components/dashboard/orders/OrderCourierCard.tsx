"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import {
  LuRefreshCw,
  LuRotateCcw,
  LuShieldAlert,
  LuShieldCheck,
  LuTruck,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  bookOrderWithSteadfast,
  checkCustomerFraud,
  createCourierReturnRequest,
  syncOrderCourierStatus,
} from "@/api/courier";
import type { DashboardOrder } from "@/api/orders";

interface OrderCourierCardProps {
  order: DashboardOrder;
}

const OrderCourierCard = ({ order }: OrderCourierCardProps) => {
  const queryClient = useQueryClient();
  const defaultCod = order.paymentStatus === "paid" ? 0 : order.total;

  const [codAmount, setCodAmount] = useState<string>(String(defaultCod));
  const [note, setNote] = useState("");
  const [deliveryType, setDeliveryType] = useState<0 | 1>(0);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnReason, setReturnReason] = useState("");

  const fraudQuery = useQuery({
    queryKey: ["fraud-check", order.customer.phone],
    queryFn: () => checkCustomerFraud(order.customer.phone),
    enabled: Boolean(order.customer.phone),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const bookMutation = useMutation({
    mutationFn: () =>
      bookOrderWithSteadfast(order._id, {
        codAmount: Number(codAmount) || 0,
        note: note.trim() || undefined,
        deliveryType,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Booked with Steadfast");
      queryClient.invalidateQueries({ queryKey: ["order", order._id] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to book with Steadfast",
      );
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => syncOrderCourierStatus(order._id),
    onSuccess: (res) => {
      toast.success(res.message || "Courier status synced");
      queryClient.invalidateQueries({ queryKey: ["order", order._id] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to sync courier status",
      );
    },
  });

  const returnMutation = useMutation({
    mutationFn: () =>
      createCourierReturnRequest({
        consignment_id: order.courier?.consignmentId,
        invoice: order.orderNumber,
        reason: returnReason.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Return request submitted to Steadfast");
      setShowReturnForm(false);
      setReturnReason("");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to submit return request",
      );
    },
  });

  const fraudData = fraudQuery.data;
  const totalParcels = Number(fraudData?.total_parcels ?? 0);
  const totalDelivered = Number(fraudData?.total_delivered ?? 0);
  const totalCancelled = Number(fraudData?.total_cancelled ?? 0);
  const cancelRate =
    totalParcels > 0 ? Math.round((totalCancelled / totalParcels) * 100) : 0;

  return (
    <section className="bg-base-100 p-5 rounded-box space-y-4 print:hidden">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <LuTruck className="size-5 text-primary" />
          Steadfast Courier
        </h2>
        {order.courier?.status ? (
          <span className="badge badge-primary badge-sm capitalize">
            {order.courier.status.replace(/_/g, " ")}
          </span>
        ) : null}
      </div>

      {/* Fraud Check Summary */}
      <div className="rounded-xl bg-base-200/60 p-3 text-xs space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold uppercase tracking-wider opacity-70">
            Customer Delivery History
          </span>
          {fraudQuery.isLoading ? (
            <span className="loading loading-spinner loading-xs" />
          ) : fraudQuery.isError ? (
            <span className="opacity-60">Unavailable</span>
          ) : cancelRate >= 30 ? (
            <span className="badge badge-error badge-xs gap-1">
              <LuShieldAlert className="size-3" /> High Risk ({cancelRate}% cancel)
            </span>
          ) : (
            <span className="badge badge-success badge-xs gap-1">
              <LuShieldCheck className="size-3" /> Good ({totalDelivered}/{totalParcels})
            </span>
          )}
        </div>
        {fraudData && !fraudQuery.isError ? (
          <div className="flex items-center gap-3 opacity-80">
            <span>Total: {totalParcels}</span>
            <span className="text-success">Delivered: {totalDelivered}</span>
            <span className="text-error">Cancelled: {totalCancelled}</span>
          </div>
        ) : null}
      </div>

      {!order.courier?.consignmentId ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="form-control">
              <span className="label-text text-xs font-medium mb-1 block">
                COD Amount (BDT)
              </span>
              <input
                type="number"
                min={0}
                className="input input-bordered input-sm w-full"
                value={codAmount}
                onChange={(e) => setCodAmount(e.target.value)}
              />
            </label>
            <label className="form-control">
              <span className="label-text text-xs font-medium mb-1 block">
                Delivery Type
              </span>
              <select
                className="select select-bordered select-sm w-full"
                value={deliveryType}
                onChange={(e) =>
                  setDeliveryType(Number(e.target.value) === 1 ? 1 : 0)
                }
              >
                <option value={0}>Home Delivery</option>
                <option value={1}>Point / Hub Pickup</option>
              </select>
            </label>
          </div>

          <label className="form-control">
            <span className="label-text text-xs font-medium mb-1 block">
              Courier Note (optional)
            </span>
            <input
              type="text"
              maxLength={450}
              placeholder="e.g. Fragile glass frame, call before delivery"
              className="input input-bordered input-sm w-full"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="btn btn-primary btn-sm w-full rounded-full gap-2"
            disabled={bookMutation.isPending}
            onClick={() => bookMutation.mutate()}
          >
            {bookMutation.isPending ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <LuTruck className="size-4" />
            )}
            Send to Steadfast
          </button>
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2 text-xs bg-base-200/40 p-3 rounded-xl">
            <div>
              <span className="opacity-60 block">Consignment ID</span>
              <span className="font-mono font-semibold">
                {order.courier.consignmentId}
              </span>
            </div>
            <div>
              <span className="opacity-60 block">Tracking Code</span>
              <span className="font-mono font-semibold">
                {order.courier.trackingCode || "—"}
              </span>
            </div>
            <div>
              <span className="opacity-60 block">COD Amount</span>
              <span className="font-semibold">
                ৳{(order.courier.codAmount ?? 0).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="opacity-60 block">Delivery Charge</span>
              <span className="font-semibold">
                ৳{(order.courier.deliveryCharge ?? 0).toLocaleString()}
              </span>
            </div>
          </div>

          {order.courier.returnStatus ? (
            <div className="text-xs badge badge-warning badge-outline w-full justify-start py-2">
              Return: {order.courier.returnStatus.replace(/_/g, " ")}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline btn-xs rounded-full gap-1.5 flex-1"
              disabled={syncMutation.isPending}
              onClick={() => syncMutation.mutate()}
            >
              <LuRefreshCw
                className={`size-3.5 ${syncMutation.isPending ? "animate-spin" : ""}`}
              />
              Sync Status
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-xs rounded-full gap-1.5"
              onClick={() => setShowReturnForm((prev) => !prev)}
            >
              <LuRotateCcw className="size-3.5" />
              Return
            </button>
          </div>

          {showReturnForm ? (
            <div className="space-y-2 p-3 rounded-xl border border-base-300">
              <input
                type="text"
                placeholder="Reason for return request..."
                className="input input-bordered input-xs w-full"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => setShowReturnForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-warning btn-xs"
                  disabled={returnMutation.isPending}
                  onClick={() => returnMutation.mutate()}
                >
                  Submit Return
                </button>
              </div>
            </div>
          ) : null}

          {order.courier.trackingHistory &&
          order.courier.trackingHistory.length > 0 ? (
            <div className="space-y-2 pt-2 border-t border-base-200">
              <div className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Tracking Timeline
              </div>
              <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {[...order.courier.trackingHistory]
                  .reverse()
                  .map((step, idx) => (
                    <li
                      key={`${step.updatedAt}-${idx}`}
                      className="text-xs border-l-2 border-primary/40 pl-2.5 py-0.5"
                    >
                      <div className="font-medium capitalize">
                        {step.status.replace(/_/g, " ")}
                      </div>
                      {step.message ? (
                        <div className="opacity-75">{step.message}</div>
                      ) : null}
                      <div className="opacity-50 text-[11px]">
                        {moment(step.updatedAt).format("DD MMM, hh:mm A")}
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
};

export default OrderCourierCard;
