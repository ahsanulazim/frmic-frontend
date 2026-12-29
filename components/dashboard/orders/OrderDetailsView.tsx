"use client";

import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuArrowLeft,
  LuImage,
  LuLayoutDashboard,
  LuPencil,
  LuPrinter,
  LuTrash2,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  getOrderById,
  updateOrderStatus,
  type OrderAddress,
  type OrderStatus,
  type PaymentStatus,
} from "@/api/orders";
import OrderDeleteModal from "./OrderDeleteModal";
import OrderCourierCard from "./OrderCourierCard";

interface OrderDetailsViewProps {
  orderId: string;
}

const ORDER_STATUS_BADGES: Record<OrderStatus, string> = {
  order_placed: "badge-warning",
  accepted: "badge-info",
  in_progress: "badge-primary",
  on_the_way: "badge-secondary",
  delivered: "badge-success",
  cancelled: "badge-error",
};

const PAYMENT_STATUS_BADGES: Record<PaymentStatus, string> = {
  unpaid: "badge-warning",
  paid: "badge-success",
  refunded: "badge-error",
};

const AddressBlock = ({
  title,
  address,
}: {
  title: string;
  address?: OrderAddress;
}) => {
  if (!address) return null;
  return (
    <div className="space-y-1 text-sm">
      <div className="font-semibold text-xs uppercase tracking-wider opacity-60">
        {title}
      </div>
      <p>{address.address}</p>
      <p className="opacity-80">
        {[address.thana, address.district, address.country]
          .filter(Boolean)
          .join(", ")}
      </p>
    </div>
  );
};

const OrderDetailsView = ({ orderId }: OrderDetailsViewProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const deleteModalRef = useRef<HTMLDialogElement | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: Boolean(orderId),
  });

  const statusMutation = useMutation({
    mutationFn: (payload: {
      orderStatus?: OrderStatus;
      paymentStatus?: PaymentStatus;
    }) => updateOrderStatus(orderId, payload),
    onSuccess: (res) => {
      toast.success(res.message || "Order updated");
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update order";
      toast.error(message);
    },
  });

  if (isLoading) {
    return (
      <main className="space-y-5">
        <div className="skeleton h-8 w-64" />
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="skeleton h-64 w-full rounded-box" />
            <div className="skeleton h-40 w-full rounded-box" />
          </div>
          <div className="space-y-5">
            <div className="skeleton h-44 w-full rounded-box" />
            <div className="skeleton h-48 w-full rounded-box" />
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
            "Failed to load order details."}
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

  const order = data.order;
  const formattedDate = moment(order.createdAt).isValid()
    ? moment(order.createdAt).format("Do MMM, YYYY • h:mm A")
    : "—";

  return (
    <main className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="breadcrumbs text-sm print:hidden">
            <ul>
              <li>
                <Link href="/dashboard">
                  <LuLayoutDashboard />
                </Link>
              </li>
              <li>
                <Link href="/dashboard/orders">Orders</Link>
              </li>
              <li>{order.orderNumber}</li>
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <h1 className="text-2xl md:text-3xl font-bold">
              Order {order.orderNumber}
            </h1>
            <span
              className={`badge capitalize ${
                ORDER_STATUS_BADGES[order.orderStatus] || "badge-ghost"
              }`}
            >
              {order.orderStatus}
            </span>
            <span
              className={`badge capitalize ${
                PAYMENT_STATUS_BADGES[order.paymentStatus] || "badge-ghost"
              }`}
            >
              {order.paymentStatus}
            </span>
          </div>
          <p className="text-xs opacity-70 mt-1">
            Placed on {formattedDate} • Cash on Delivery
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Link
            href="/dashboard/orders"
            className="btn btn-ghost btn-sm rounded-full"
          >
            <LuArrowLeft /> Back
          </Link>
          <Link
            href={`/dashboard/orders/${order._id}/edit`}
            className="btn btn-outline btn-sm rounded-full"
          >
            <LuPencil /> Edit Order
          </Link>
          <button
            type="button"
            className="btn btn-outline btn-sm rounded-full"
            onClick={() => window.print()}
          >
            <LuPrinter /> Print Invoice
          </button>
          <button
            type="button"
            className="btn btn-error btn-sm rounded-full"
            onClick={() => deleteModalRef.current?.showModal()}
          >
            <LuTrash2 /> Delete
          </button>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Left: Items + Totals */}
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">
                Order Items ({order.totalItems})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="table">
                <thead className="bg-base-200">
                  <tr>
                    <th>Product</th>
                    <th className="text-right">Unit Price</th>
                    <th className="text-center">Qty</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, idx) => {
                    const variantEntries = item.variantOptions
                      ? Object.entries(item.variantOptions)
                      : [];
                    return (
                      <tr key={`${item.productId}-${item.variantId || idx}`}>
                        <td>
                          <div className="flex items-center gap-3 min-w-48">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="h-12 w-12 shrink-0 rounded-lg bg-base-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-base-200 text-base-content/40">
                                <LuImage className="text-lg" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-medium line-clamp-2">
                                {item.title}
                              </div>
                              {item.sku ? (
                                <div className="text-xs opacity-60">
                                  SKU: {item.sku}
                                </div>
                              ) : null}
                              {variantEntries.length > 0 ? (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {variantEntries.map(([k, v]) => (
                                    <span
                                      key={k}
                                      className="badge badge-xs badge-ghost"
                                    >
                                      {k}: {v}
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="text-right whitespace-nowrap">
                          <span className="font-hind-siliguri">৳</span>
                          {item.unitPrice.toLocaleString()}
                        </td>
                        <td className="text-center font-medium">
                          {item.quantity}
                        </td>
                        <td className="text-right font-semibold whitespace-nowrap">
                          <span className="font-hind-siliguri">৳</span>
                          {item.lineTotal.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-base-100 p-5 rounded-box space-y-3">
            <h2 className="font-bold text-lg">Payment Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="opacity-70">Subtotal</span>
                <span>
                  <span className="font-hind-siliguri">৳</span>
                  {order.subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-70">Shipping Fee</span>
                <span>
                  <span className="font-hind-siliguri">৳</span>
                  {order.shippingFee.toLocaleString()}
                </span>
              </div>
              {order.taxes > 0 ? (
                <div className="flex justify-between">
                  <span className="opacity-70">Taxes</span>
                  <span>
                    <span className="font-hind-siliguri">৳</span>
                    {order.taxes.toLocaleString()}
                  </span>
                </div>
              ) : null}
              {order.couponDiscount > 0 ? (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>
                    -<span className="font-hind-siliguri">৳</span>
                    {order.couponDiscount.toLocaleString()}
                  </span>
                </div>
              ) : null}
              <div className="divider my-1" />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>
                  <span className="font-hind-siliguri">৳</span>
                  {order.total.toLocaleString()}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Courier + Status Controls + Customer + Addresses */}
        <div className="space-y-5">
          <OrderCourierCard order={order} />

          <section className="bg-base-100 p-5 rounded-box space-y-4 print:hidden">
            <h2 className="font-bold text-lg">Update Status</h2>
            <div className="space-y-3">
              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Order / Shipping Status
                </span>
                <select
                  className="select select-bordered w-full rounded-full"
                  value={order.orderStatus}
                  disabled={statusMutation.isPending}
                  onChange={(e) =>
                    statusMutation.mutate({
                      orderStatus: e.target.value as OrderStatus,
                    })
                  }
                >
                  <option value="order_placed">Order Placed</option>
                  <option value="accepted">Accepted</option>
                  <option value="in_progress">In Progress</option>
                  <option value="on_the_way">On the Way</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>

              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Payment Status
                </span>
                <select
                  className="select select-bordered w-full rounded-full"
                  value={order.paymentStatus}
                  disabled={statusMutation.isPending}
                  onChange={(e) =>
                    statusMutation.mutate({
                      paymentStatus: e.target.value as PaymentStatus,
                    })
                  }
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="refunded">Refunded</option>
                </select>
              </label>
            </div>
          </section>

          <section className="bg-base-100 p-5 rounded-box space-y-3">
            <h2 className="font-bold text-lg">Customer</h2>
            <div className="space-y-1.5 text-sm">
              <p className="font-semibold">{order.customer.fullName}</p>
              {order.customer.companyName ? (
                <p className="opacity-70">{order.customer.companyName}</p>
              ) : null}
              <p className="opacity-80">{order.customer.email}</p>
              <p className="opacity-80">{order.customer.phone}</p>
            </div>
          </section>

          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg">Addresses</h2>
            <AddressBlock
              title="Shipping Address"
              address={order.shippingAddress}
            />
            <div className="divider my-1" />
            {order.deliveryAddressType === "same" ? (
              <div className="text-xs opacity-60">
                Billing address is same as shipping address.
              </div>
            ) : (
              <AddressBlock
                title="Billing Address"
                address={order.billingAddress}
              />
            )}
          </section>
        </div>
      </div>

      <OrderDeleteModal
        ref={deleteModalRef}
        order={order}
        onDeleted={() => router.push("/dashboard/orders")}
      />
    </main>
  );
};

export default OrderDetailsView;
