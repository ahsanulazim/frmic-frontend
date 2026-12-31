"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LuEllipsis, LuFilter, LuFrame, LuSearch } from "react-icons/lu";
import BdtAmount from "./BdtAmount";
import type { RecentOrderItem, RecentOrderStatus } from "./mockDashboardData";

interface RecentOrdersCardProps {
  orders: RecentOrderItem[];
}

const STATUS_STYLES: Record<RecentOrderStatus, string> = {
  Delivered: "bg-emerald-500/15 text-emerald-700",
  Pending: "bg-amber-500/15 text-amber-700",
  "In Progress": "bg-sky-500/15 text-sky-700",
  "On the Way": "bg-indigo-500/15 text-indigo-700",
  Cancelled: "bg-rose-500/15 text-rose-700",
};

const RecentOrdersCard = ({ orders }: RecentOrdersCardProps) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | RecentOrderStatus>(
    "all",
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const categories = useMemo(
    () => Array.from(new Set(orders.map((o) => o.category))),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.orderNumber.toLowerCase().includes(q) ||
        item.productName.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q)
      );
    });
  }, [orders, search, category, statusFilter]);

  const allSelected =
    filteredOrders.length > 0 &&
    filteredOrders.every((o) => selectedIds.includes(o.id));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOrders.map((o) => o.id));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="bg-base-100 rounded-box p-5 border border-base-200 flex flex-col gap-4 h-full">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <h2 className="text-base font-semibold text-base-content">
            Recent Orders
          </h2>
          <p className="text-xs text-base-content/60">
            Keep track of all orders here
          </p>
        </div>

        <div className="flex items-center gap-2 max-xs:flex-wrap">
          <label className="input input-sm rounded-full w-full max-w-xs bg-base-200/50 border-base-300">
            <LuSearch className="w-3.5 h-3.5 opacity-60" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              aria-label="Search recent orders"
            />
          </label>
          <div className="flex gap-2 items-center">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="select select-sm rounded-full bg-base-100 border-base-300 min-w-36"
            >
              <option value="all">All Category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="btn btn-sm rounded-full bg-base-200/60 border-base-300 font-medium"
              >
                <LuFilter />
                {statusFilter === "all" ? "Filter" : statusFilter}
              </button>
              <ul
                tabIndex={0}
                className="dropdown-content menu bg-base-100 rounded-box z-20 w-44 p-2 shadow-lg border border-base-200 mt-1 text-xs"
              >
                {(
                  [
                    "all",
                    "Delivered",
                    "Pending",
                    "In Progress",
                    "On the Way",
                    "Cancelled",
                  ] as const
                ).map((st) => (
                  <li key={st}>
                    <button
                      type="button"
                      className={
                        statusFilter === st ? "active font-semibold" : ""
                      }
                      onClick={() => setStatusFilter(st)}
                    >
                      {st === "all" ? "All Statuses" : st}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr className="text-xs text-base-content/60 border-b border-base-200">
              <th className="w-8">
                <input
                  type="checkbox"
                  aria-label="Select all orders"
                  className="checkbox checkbox-xs rounded"
                  checked={allSelected}
                  onChange={toggleAll}
                />
              </th>
              <th>Order ID</th>
              <th>Product Name</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Payment</th>
              <th>Amount</th>
              <th>Status</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="text-center py-8 text-xs text-base-content/60"
                >
                  No matching orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-base-200/40 border-b border-base-200/70 last:border-none"
                >
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select order ${order.orderNumber}`}
                      className="checkbox checkbox-xs rounded"
                      checked={selectedIds.includes(order.id)}
                      onChange={() => toggleRow(order.id)}
                    />
                  </td>
                  <td className="font-semibold text-xs whitespace-nowrap">
                    {order.orderNumber}
                  </td>
                  <td>
                    <div className="flex items-center gap-2.5 min-w-45">
                      {order.productImage && !failedImages[order.id] ? (
                        <img
                          src={order.productImage}
                          alt={order.productName}
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [order.id]: true,
                            }))
                          }
                          className="w-8 h-8 rounded-lg object-cover shrink-0 bg-base-200"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                          <LuFrame className="w-4 h-4" />
                        </div>
                      )}
                      <div className="leading-tight">
                        <div className="text-xs font-medium text-base-content line-clamp-1">
                          {order.productName}
                        </div>
                        {order.extraProducts > 0 && (
                          <div className="text-[11px] text-base-content/55">
                            +{order.extraProducts} other products
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-xs whitespace-nowrap">
                    {order.customer}
                  </td>
                  <td className="text-xs text-base-content/70 whitespace-nowrap">
                    {order.date}
                  </td>
                  <td className="text-xs text-base-content/70 whitespace-nowrap">
                    {order.payment}
                  </td>
                  <td className="text-xs font-semibold whitespace-nowrap">
                    <BdtAmount amount={order.amount} />
                  </td>
                  <td>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${STATUS_STYLES[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <Link
                      href="/dashboard/orders"
                      aria-label={`View order ${order.orderNumber}`}
                      className="btn btn-ghost btn-xs btn-circle text-base-content/60"
                    >
                      <LuEllipsis className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentOrdersCard;
