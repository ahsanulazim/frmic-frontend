"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LuPlus, LuSearch } from "react-icons/lu";
import type { OrderStatus, PaymentStatus } from "@/api/orders";
import OrdersTable from "./OrdersTable";

const OrdersSection = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | "">("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <section className="bg-base-100 p-5 rounded-box space-y-5">
      <div className="flex justify-between items-start md:items-center max-md:flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
          <label
            htmlFor="orders-search"
            className="input rounded-full w-full md:max-w-lg"
          >
            <LuSearch className="opacity-50" />
            <input
              id="orders-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search orders by ID, customer, phone, email or district..."
            />
          </label>
          <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
            <select
              aria-label="Filter orders by order status"
              className="select rounded-full sm:w-44 shrink-0"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as OrderStatus | "")
              }
            >
              <option value="">All Order Status</option>
              <option value="order_placed">Order Placed</option>
              <option value="accepted">Accepted</option>
              <option value="in_progress">In Progress</option>
              <option value="on_the_way">On the Way</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              aria-label="Filter orders by payment status"
              className="select rounded-full sm:w-44 shrink-0"
              value={paymentFilter}
              onChange={(e) =>
                setPaymentFilter(e.target.value as PaymentStatus | "")
              }
            >
              <option value="">All Payment</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/dashboard/orders/add-order">
            <button
              type="button"
              className="btn btn-brand-primary rounded-full"
            >
              <LuPlus /> Add Order
            </button>
          </Link>
        </div>
      </div>
      <OrdersTable
        search={debouncedSearch}
        status={statusFilter}
        paymentStatus={paymentFilter}
      />
    </section>
  );
};

export default OrdersSection;
