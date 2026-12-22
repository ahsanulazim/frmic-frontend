"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { getOrderById } from "@/api/orders";
import OrderForm from "./OrderForm";

interface EditOrderViewProps {
  orderId: string;
}

const EditOrderView = ({ orderId }: EditOrderViewProps) => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: Boolean(orderId),
  });

  if (isLoading) {
    return (
      <main className="space-y-5">
        <div className="skeleton h-10 w-64" />
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="skeleton h-56 w-full rounded-box" />
            <div className="skeleton h-64 w-full rounded-box" />
          </div>
          <div className="space-y-5">
            <div className="skeleton h-48 w-full rounded-box" />
            <div className="skeleton h-56 w-full rounded-box" />
          </div>
        </div>
      </main>
    );
  }

  if (isError || !data?.order) {
    return (
      <main className="bg-base-100 p-8 rounded-box text-center space-y-4">
        <p className="text-error text-sm">
          {(error as any)?.response?.data?.message ||
            "Failed to load order for editing."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/dashboard/orders" className="btn btn-sm btn-ghost">
            <LuArrowLeft /> Back to Orders
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return <OrderForm mode="edit" initialOrder={data.order} />;
};

export default EditOrderView;
