"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import {
  LuActivity,
  LuBanknote,
  LuPackageCheck,
  LuRefreshCw,
  LuRotateCcw,
  LuTruck,
  LuWallet,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  createCourierPickupRequest,
  createCourierReturnRequest,
  getCourierBalance,
  getCourierParcelStatuses,
  getCourierParcelsByStatus,
  getCourierPaymentById,
  getCourierPayments,
  getCourierReturnRequests,
  getCourierStats,
  getCourierWebhookLogs,
  pingCourier,
} from "@/api/courier";

type CourierTab = "overview" | "pickups" | "returns" | "payouts" | "webhooks";

const PARCEL_STATUS_OPTIONS = [
  "in_review",
  "pending",
  "hold",
  "delivered_approval_pending",
  "partial_delivered_approval_pending",
  "cancelled_approval_pending",
  "delivered",
  "partial_delivered",
  "cancelled",
];

const formatLabel = (key: string) =>
  key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const extractArray = (payload: unknown): Record<string, unknown>[] => {
  if (Array.isArray(payload)) {
    return payload.filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    );
  }
  if (typeof payload === "object" && payload !== null) {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "parcels", "payments", "consignments", "items", "results"]) {
      if (Array.isArray(obj[key])) {
        return (obj[key] as unknown[]).filter(
          (item): item is Record<string, unknown> =>
            typeof item === "object" && item !== null,
        );
      }
      if (
        typeof obj[key] === "object" &&
        obj[key] !== null &&
        Array.isArray((obj[key] as Record<string, unknown>).data)
      ) {
        return ((obj[key] as Record<string, unknown>).data as unknown[]).filter(
          (item): item is Record<string, unknown> =>
            typeof item === "object" && item !== null,
        );
      }
    }
  }
  return [];
};

const extractFlatMetrics = (
  payload: unknown,
): Array<{ label: string; value: string | number }> => {
  if (!payload || typeof payload !== "object") return [];
  const obj = payload as Record<string, unknown>;
  const source =
    typeof obj.data === "object" && obj.data !== null && !Array.isArray(obj.data)
      ? (obj.data as Record<string, unknown>)
      : obj;

  const metrics: Array<{ label: string; value: string | number }> = [];
  for (const [key, val] of Object.entries(source)) {
    if (key === "status" || key === "message") continue;
    if (typeof val === "number" || typeof val === "string") {
      metrics.push({ label: formatLabel(key), value: val });
    } else if (typeof val === "object" && val !== null && !Array.isArray(val)) {
      const nested = val as Record<string, unknown>;
      const count = nested.count ?? nested.total ?? nested.parcels;
      const cod = nested.cod ?? nested.cod_amount ?? nested.amount;
      if (count !== undefined || cod !== undefined) {
        const parts: string[] = [];
        if (count !== undefined) parts.push(`${count} parcels`);
        if (cod !== undefined) parts.push(`৳${Number(cod).toLocaleString()}`);
        metrics.push({ label: formatLabel(key), value: parts.join(" • ") });
      }
    }
  }
  return metrics;
};

const CourierHub = () => {
  const queryClient = useQueryClient();
  const todayStr = moment().format("YYYY-MM-DD");
  const [activeTab, setActiveTab] = useState<CourierTab>("overview");
  const [selectedStatus, setSelectedStatus] = useState("pending");
  const [statsDate, setStatsDate] = useState(todayStr);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(
    null,
  );

  // Pickup form state
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupNote, setPickupNote] = useState("");

  // Return form state
  const [returnConsignmentId, setReturnConsignmentId] = useState("");
  const [returnInvoice, setReturnInvoice] = useState("");
  const [returnReason, setReturnReason] = useState("");

  const pingQuery = useQuery({
    queryKey: ["courier-ping"],
    queryFn: pingCourier,
    retry: false,
  });

  const balanceQuery = useQuery({
    queryKey: ["courier-balance"],
    queryFn: getCourierBalance,
    retry: false,
  });

  const parcelStatusesQuery = useQuery({
    queryKey: ["courier-parcel-statuses"],
    queryFn: getCourierParcelStatuses,
    retry: false,
  });

  const parcelsByStatusQuery = useQuery({
    queryKey: ["courier-parcels-by-status", selectedStatus],
    queryFn: () => getCourierParcelsByStatus(selectedStatus),
    enabled: activeTab === "overview",
    retry: false,
  });

  const statsQuery = useQuery({
    queryKey: ["courier-stats", statsDate],
    queryFn: () =>
      getCourierStats({
        start_date: statsDate,
        end_date: statsDate,
      }),
    enabled: activeTab === "overview",
    retry: false,
  });

  const returnsQuery = useQuery({
    queryKey: ["courier-returns"],
    queryFn: () => getCourierReturnRequests(),
    enabled: activeTab === "returns",
    retry: false,
  });

  const paymentsQuery = useQuery({
    queryKey: ["courier-payments"],
    queryFn: () => getCourierPayments(),
    enabled: activeTab === "payouts",
    retry: false,
  });

  const paymentDetailsQuery = useQuery({
    queryKey: ["courier-payment-detail", selectedPaymentId],
    queryFn: () => getCourierPaymentById(selectedPaymentId!),
    enabled: activeTab === "payouts" && Boolean(selectedPaymentId),
    retry: false,
  });

  const webhookLogsQuery = useQuery({
    queryKey: ["courier-webhook-logs"],
    queryFn: () => getCourierWebhookLogs(50),
    enabled: activeTab === "webhooks",
  });

  const pickupMutation = useMutation({
    mutationFn: () =>
      createCourierPickupRequest({
        address: pickupAddress.trim() || undefined,
        note: pickupNote.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Pickup request sent to Steadfast");
      setPickupAddress("");
      setPickupNote("");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create pickup request",
      );
    },
  });

  const returnMutation = useMutation({
    mutationFn: () =>
      createCourierReturnRequest({
        consignment_id: returnConsignmentId
          ? Number(returnConsignmentId)
          : undefined,
        invoice: returnInvoice.trim() || undefined,
        reason: returnReason.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Return request submitted");
      setReturnConsignmentId("");
      setReturnInvoice("");
      setReturnReason("");
      queryClient.invalidateQueries({ queryKey: ["courier-returns"] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create return request",
      );
    },
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ["courier-ping"] });
    queryClient.invalidateQueries({ queryKey: ["courier-balance"] });
    queryClient.invalidateQueries({ queryKey: ["courier-parcel-statuses"] });
    queryClient.invalidateQueries({ queryKey: ["courier-parcels-by-status"] });
    queryClient.invalidateQueries({ queryKey: ["courier-stats"] });
    queryClient.invalidateQueries({ queryKey: ["courier-returns"] });
    queryClient.invalidateQueries({ queryKey: ["courier-payments"] });
    queryClient.invalidateQueries({ queryKey: ["courier-webhook-logs"] });
  };

  const parcelsList = extractArray(parcelsByStatusQuery.data);
  const parcelStateMetrics = extractFlatMetrics(parcelStatusesQuery.data);
  const overallStatsMetrics = extractFlatMetrics(statsQuery.data);
  const returnsList = extractArray(returnsQuery.data);
  const paymentsList = extractArray(paymentsQuery.data);
  const paymentDetailItems = extractArray(paymentDetailsQuery.data);
  const paymentDetailMetrics = extractFlatMetrics(paymentDetailsQuery.data);

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <LuTruck className="size-6 text-primary" />
            Steadfast Courier Hub
          </h1>
          <p className="text-sm opacity-70">
            Manage parcels, pickups, returns, payouts, and live webhook events
            without leaving your dashboard.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm rounded-full gap-2"
          onClick={refreshAll}
        >
          <LuRefreshCw className="size-4" />
          Refresh Data
        </button>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-base-100 p-5 rounded-box flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider opacity-60">
              Current Balance
            </p>
            <p className="text-2xl font-bold mt-1">
              {balanceQuery.isLoading ? (
                <span className="loading loading-dots loading-sm" />
              ) : balanceQuery.isError ? (
                <span className="text-sm text-error">Unavailable</span>
              ) : (
                `৳${(balanceQuery.data?.current_balance ?? 0).toLocaleString()}`
              )}
            </p>
          </div>
          <div className="p-3 rounded-full bg-primary/10 text-primary">
            <LuWallet className="size-6" />
          </div>
        </div>

        <div className="bg-base-100 p-5 rounded-box flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider opacity-60">
              API Connection
            </p>
            <p className="text-lg font-semibold mt-1">
              {pingQuery.isLoading ? (
                <span className="loading loading-dots loading-sm" />
              ) : pingQuery.data?.ok ? (
                <span className="text-success">Connected</span>
              ) : (
                <span className="text-error">Disconnected</span>
              )}
            </p>
          </div>
          <div className="p-3 rounded-full bg-success/10 text-success">
            <LuActivity className="size-6" />
          </div>
        </div>

        <div className="bg-base-100 p-5 rounded-box flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider opacity-60">
              Live Parcel Summary
            </p>
            <p className="text-sm mt-1 opacity-80">
              {parcelStatusesQuery.isLoading
                ? "Loading..."
                : parcelStatusesQuery.isError
                  ? "Check API keys in .env"
                  : `${parcelStateMetrics.length} active state metrics`}
            </p>
          </div>
          <div className="p-3 rounded-full bg-secondary/10 text-secondary">
            <LuPackageCheck className="size-6" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" className="tabs tabs-boxed bg-base-100 p-1.5 w-fit">
        {(
          [
            { id: "overview", label: "Parcels & Stats" },
            { id: "pickups", label: "Pickup Requests" },
            { id: "returns", label: "Returns" },
            { id: "payouts", label: "Payouts" },
            { id: "webhooks", label: "Webhook Logs" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            className={`tab rounded-lg ${activeTab === tab.id ? "tab-active bg-primary text-primary-content font-medium" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-lg">Live Parcels by Status</h2>
              <select
                className="select select-bordered select-sm rounded-full"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {PARCEL_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {formatLabel(st)}
                  </option>
                ))}
              </select>
            </div>

            {parcelsByStatusQuery.isLoading ? (
              <div className="py-10 text-center">
                <span className="loading loading-spinner" />
              </div>
            ) : parcelsByStatusQuery.isError ? (
              <p className="text-sm text-error py-6 text-center">
                Failed to load parcels for this status.
              </p>
            ) : parcelsList.length === 0 ? (
              <p className="text-sm opacity-60 py-8 text-center">
                No parcels in &ldquo;{formatLabel(selectedStatus)}&rdquo; state.
              </p>
            ) : (
              <div className="overflow-x-auto max-h-80">
                <table className="table table-xs">
                  <thead>
                    <tr>
                      <th>CID</th>
                      <th>Invoice</th>
                      <th>Recipient</th>
                      <th>COD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parcelsList.map((parcel, idx) => (
                      <tr key={String(parcel.consignment_id ?? parcel.id ?? idx)}>
                        <td className="font-mono">
                          {String(parcel.consignment_id ?? parcel.id ?? "—")}
                        </td>
                        <td className="font-mono">
                          {String(parcel.invoice ?? "—")}
                        </td>
                        <td>
                          <div className="font-medium">
                            {String(parcel.recipient_name ?? "—")}
                          </div>
                          <div className="text-[11px] opacity-60">
                            {String(parcel.recipient_phone ?? "")}
                          </div>
                        </td>
                        <td className="font-semibold">
                          ৳{Number(parcel.cod_amount ?? 0).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-lg">
                Parcel Statuses & Overall Stats
              </h2>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  aria-label="Select stats date"
                  className="input input-bordered input-sm rounded-full"
                  max={todayStr}
                  value={statsDate}
                  onChange={(e) => {
                    if (e.target.value) setStatsDate(e.target.value);
                  }}
                />
                {statsDate !== todayStr ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs rounded-full"
                    onClick={() => setStatsDate(todayStr)}
                  >
                    Today
                  </button>
                ) : null}
              </div>
            </div>

            {parcelStatusesQuery.isLoading || statsQuery.isLoading ? (
              <div className="py-10 text-center">
                <span className="loading loading-spinner" />
              </div>
            ) : (
              <div className="space-y-4">
                {parcelStateMetrics.length > 0 ? (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-2">
                      Parcel States
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {parcelStateMetrics.map((m) => (
                        <div
                          key={m.label}
                          className="bg-base-200/60 p-3 rounded-xl"
                        >
                          <div className="text-[11px] opacity-70 truncate">
                            {m.label}
                          </div>
                          <div className="font-bold text-sm mt-0.5">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {overallStatsMetrics.length > 0 ? (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-2">
                      Stats for {moment(statsDate).format("DD MMM YYYY")}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {overallStatsMetrics.map((m) => (
                        <div
                          key={m.label}
                          className="bg-base-200/60 p-3 rounded-xl"
                        >
                          <div className="text-[11px] opacity-70 truncate">
                            {m.label}
                          </div>
                          <div className="font-bold text-sm mt-0.5">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {parcelStateMetrics.length === 0 &&
                overallStatsMetrics.length === 0 ? (
                  <p className="text-sm opacity-60 py-6 text-center">
                    No stats available yet.
                  </p>
                ) : null}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {activeTab === "pickups" ? (
        <section className="bg-base-100 p-5 rounded-box max-w-xl space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <LuTruck className="size-5 text-primary" />
            Request Rider Pickup
          </h2>
          <p className="text-sm opacity-70">
            Ask a Steadfast rider to collect parcels from your pickup address.
          </p>
          <div className="space-y-3">
            <label className="form-control">
              <span className="label-text text-xs font-medium mb-1 block">
                Pickup Address (optional if default is set)
              </span>
              <input
                type="text"
                className="input input-bordered w-full"
                placeholder="House, Road, Area, District"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
              />
            </label>
            <label className="form-control">
              <span className="label-text text-xs font-medium mb-1 block">
                Note for Rider (optional)
              </span>
              <textarea
                rows={3}
                className="textarea textarea-bordered w-full"
                placeholder="e.g. 12 parcels ready at reception"
                value={pickupNote}
                onChange={(e) => setPickupNote(e.target.value)}
              />
            </label>
            <button
              type="button"
              className="btn btn-primary rounded-full"
              disabled={pickupMutation.isPending}
              onClick={() => pickupMutation.mutate()}
            >
              {pickupMutation.isPending ? (
                <span className="loading loading-spinner loading-xs" />
              ) : null}
              Submit Pickup Request
            </button>
          </div>
        </section>
      ) : null}

      {activeTab === "returns" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <LuRotateCcw className="size-5 text-warning" />
              Create Return Request
            </h2>
            <div className="space-y-3">
              <label className="form-control">
                <span className="label-text text-xs font-medium mb-1 block">
                  Consignment ID
                </span>
                <input
                  type="number"
                  className="input input-bordered input-sm w-full"
                  placeholder="e.g. 123456"
                  value={returnConsignmentId}
                  onChange={(e) => setReturnConsignmentId(e.target.value)}
                />
              </label>
              <label className="form-control">
                <span className="label-text text-xs font-medium mb-1 block">
                  Or Invoice (Order Number)
                </span>
                <input
                  type="text"
                  className="input input-bordered input-sm w-full"
                  placeholder="e.g. FRM-20261222-ABC123"
                  value={returnInvoice}
                  onChange={(e) => setReturnInvoice(e.target.value)}
                />
              </label>
              <label className="form-control">
                <span className="label-text text-xs font-medium mb-1 block">
                  Reason
                </span>
                <textarea
                  rows={2}
                  className="textarea textarea-bordered textarea-sm w-full"
                  placeholder="Reason for return..."
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="btn btn-warning btn-sm w-full rounded-full"
                disabled={
                  returnMutation.isPending ||
                  (!returnConsignmentId && !returnInvoice.trim())
                }
                onClick={() => returnMutation.mutate()}
              >
                Submit Return Request
              </button>
            </div>
          </section>

          <section className="lg:col-span-2 bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg">Return Requests List</h2>
            {returnsQuery.isLoading ? (
              <div className="py-10 text-center">
                <span className="loading loading-spinner" />
              </div>
            ) : returnsQuery.isError ? (
              <p className="text-sm text-error py-6 text-center">
                Failed to load return requests.
              </p>
            ) : returnsList.length === 0 ? (
              <p className="text-sm opacity-60 py-8 text-center">
                No return requests found.
              </p>
            ) : (
              <div className="overflow-x-auto max-h-96">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Consignment</th>
                      <th>Status</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {returnsList.map((item, idx) => (
                      <tr key={String(item.id ?? idx)}>
                        <td className="font-mono text-xs">
                          #{String(item.id ?? "—")}
                        </td>
                        <td className="font-mono text-xs">
                          {String(item.consignment_id ?? item.invoice ?? "—")}
                        </td>
                        <td>
                          <span className="badge badge-sm badge-outline capitalize">
                            {formatLabel(String(item.status ?? "pending"))}
                          </span>
                        </td>
                        <td className="text-xs opacity-80">
                          {String(item.reason ?? "—")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : null}

      {activeTab === "payouts" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <LuBanknote className="size-5 text-success" />
              Payouts History
            </h2>
            {paymentsQuery.isLoading ? (
              <div className="py-10 text-center">
                <span className="loading loading-spinner" />
              </div>
            ) : paymentsQuery.isError ? (
              <p className="text-sm text-error py-6 text-center">
                Failed to load payouts.
              </p>
            ) : paymentsList.length === 0 ? (
              <p className="text-sm opacity-60 py-8 text-center">
                No payouts recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto max-h-96">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Payment ID</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentsList.map((p, idx) => {
                      const pid = String(p.id ?? p.payment_id ?? idx);
                      const isSelected = selectedPaymentId === pid;
                      return (
                        <tr
                          key={pid}
                          className={`cursor-pointer hover:bg-base-200/60 ${isSelected ? "bg-primary/10" : ""}`}
                          onClick={() => setSelectedPaymentId(pid)}
                        >
                          <td className="font-mono text-xs font-semibold">
                            #{pid}
                          </td>
                          <td className="font-semibold">
                            ৳
                            {Number(
                              p.amount ?? p.total_amount ?? 0,
                            ).toLocaleString()}
                          </td>
                          <td>
                            <span className="badge badge-xs badge-outline capitalize">
                              {formatLabel(String(p.status ?? "paid"))}
                            </span>
                          </td>
                          <td className="text-xs opacity-70">
                            {p.created_at
                              ? moment(String(p.created_at)).format("DD MMM YYYY")
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg">
              Payout Details{" "}
              {selectedPaymentId ? `(#${selectedPaymentId})` : ""}
            </h2>
            {!selectedPaymentId ? (
              <p className="text-sm opacity-60 py-8 text-center">
                Click any payout on the left to inspect settled parcels.
              </p>
            ) : paymentDetailsQuery.isLoading ? (
              <div className="py-10 text-center">
                <span className="loading loading-spinner" />
              </div>
            ) : paymentDetailItems.length > 0 ? (
              <div className="overflow-x-auto max-h-96">
                <table className="table table-xs">
                  <thead>
                    <tr>
                      <th>Consignment</th>
                      <th>Invoice</th>
                      <th>COD</th>
                      <th>Charge</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentDetailItems.map((item, idx) => (
                      <tr key={String(item.consignment_id ?? idx)}>
                        <td className="font-mono">
                          {String(item.consignment_id ?? "—")}
                        </td>
                        <td className="font-mono">
                          {String(item.invoice ?? "—")}
                        </td>
                        <td>
                          ৳{Number(item.cod_amount ?? 0).toLocaleString()}
                        </td>
                        <td>
                          ৳{Number(item.delivery_charge ?? 0).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : paymentDetailMetrics.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5">
                {paymentDetailMetrics.map((m) => (
                  <div key={m.label} className="bg-base-200/60 p-3 rounded-xl">
                    <div className="text-[11px] opacity-70">{m.label}</div>
                    <div className="font-bold text-sm mt-0.5">{m.value}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm opacity-60 py-8 text-center">
                No parcel breakdown available for this payout.
              </p>
            )}
          </section>
        </div>
      ) : null}

      {activeTab === "webhooks" ? (
        <section className="bg-base-100 p-5 rounded-box space-y-4">
          <h2 className="font-bold text-lg">Recent Webhook Events</h2>
          {webhookLogsQuery.isLoading ? (
            <div className="py-8 text-center">
              <span className="loading loading-spinner" />
            </div>
          ) : !webhookLogsQuery.data?.logs?.length ? (
            <p className="text-sm opacity-70 py-6 text-center">
              No webhook events received yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Invoice</th>
                    <th>Consignment ID</th>
                    <th>Received At</th>
                  </tr>
                </thead>
                <tbody>
                  {webhookLogsQuery.data.logs.map((log) => (
                    <tr key={log._id}>
                      <td>
                        <span className="badge badge-sm badge-outline">
                          {log.notificationType}
                        </span>
                      </td>
                      <td className="font-mono text-xs">
                        {log.invoice || "—"}
                      </td>
                      <td className="font-mono text-xs">
                        {log.consignmentId ?? "—"}
                      </td>
                      <td className="text-xs opacity-70">
                        {moment(log.createdAt).format("DD MMM YYYY, hh:mm A")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
};

export default CourierHub;
