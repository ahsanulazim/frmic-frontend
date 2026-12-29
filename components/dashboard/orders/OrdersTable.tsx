"use client";

import { useEffect, useRef, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import moment from "moment";
import Link from "next/link";
import { LuEye, LuPencil, LuRefreshCw, LuTrash2, LuTruck } from "react-icons/lu";
import { toast } from "sonner";
import {
  bookOrderWithSteadfast,
  syncOrderCourierStatus,
} from "@/api/courier";
import {
  getAllOrders,
  updateOrderStatus,
  type DashboardOrder,
  type OrderStatus,
  type PaymentStatus,
} from "@/api/orders";
import Pagination from "@/components/layout/Pagination";
import { OrdersTableSkeleton } from "@/components/skeleton/OrdersTableSkeleton";
import OrderDeleteModal from "./OrderDeleteModal";
import OrdersBulkBar from "./OrdersBulkBar";

interface OrdersTableProps {
  search?: string;
  status?: OrderStatus | "";
  paymentStatus?: PaymentStatus | "";
}

const ITEMS_PER_PAGE = 10;

const ORDER_STATUS_SELECT_CLASSES: Record<OrderStatus, string> = {
  order_placed: "select-warning",
  accepted: "select-info",
  in_progress: "select-primary",
  on_the_way: "select-secondary",
  delivered: "select-success",
  cancelled: "select-error",
};

const PAYMENT_STATUS_SELECT_CLASSES: Record<PaymentStatus, string> = {
  unpaid: "select-warning",
  paid: "select-success",
  refunded: "select-error",
};

const formatOrderDate = (isoDate: string) => {
  const parsed = moment(isoDate);
  return parsed.isValid() ? parsed.format("Do MMM, YYYY") : "—";
};

const OrdersTable = ({
  search = "",
  status = "",
  paymentStatus = "",
}: OrdersTableProps) => {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [orderToDelete, setOrderToDelete] = useState<DashboardOrder | null>(
    null,
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const deleteModalRef = useRef<HTMLDialogElement | null>(null);
  const selectAllRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, status, paymentStatus]);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [
      "orders",
      currentPage,
      ITEMS_PER_PAGE,
      search,
      status,
      paymentStatus,
    ],
    queryFn: () =>
      getAllOrders({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search,
        status,
        paymentStatus,
      }),
    placeholderData: keepPreviousData,
  });

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);

  const pageOrderIds = orders.map((o) => o._id);
  const selectedOnPageCount = pageOrderIds.filter((id) =>
    selectedIds.includes(id),
  ).length;
  const allPageSelected =
    pageOrderIds.length > 0 && selectedOnPageCount === pageOrderIds.length;
  const somePageSelected =
    selectedOnPageCount > 0 && selectedOnPageCount < pageOrderIds.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = somePageSelected;
    }
  }, [somePageSelected]);

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus };
    }) => updateOrderStatus(id, payload),
    onMutate: ({ id }) => {
      setUpdatingId(id);
    },
    onSuccess: (res) => {
      toast.success(res.message || "Order updated");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update order status";
      toast.error(message);
    },
    onSettled: () => {
      setUpdatingId(null);
    },
  });

  const toggleSelectAllOnPage = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageOrderIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageOrderIds])));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const openSingleDeleteModal = (order: DashboardOrder) => {
    setOrderToDelete(order);
    deleteModalRef.current?.showModal();
  };

  const openBulkDeleteModal = () => {
    setOrderToDelete(null);
    deleteModalRef.current?.showModal();
  };

  const handleDeleted = () => {
    const deletedCount = orderToDelete ? 1 : selectedIds.length;
    setOrderToDelete(null);
    setSelectedIds([]);
    if (orders.length <= deletedCount && currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-box">
        <table className="table">
          <thead className="bg-base-200">
            <tr>
              <th>
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  aria-label="Select all orders on this page"
                  className="checkbox checkbox-sm"
                  checked={allPageSelected}
                  onChange={toggleSelectAllOnPage}
                  disabled={orders.length === 0 || isLoading}
                />
              </th>
              <th>Order</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Order Status</th>
              <th>Courier</th>
              <th>Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody
            className={
              isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
            }
          >
            {isLoading ? (
              <OrdersTableSkeleton ITEMS_PER_PAGE={ITEMS_PER_PAGE} />
            ) : isError ? (
              <tr>
                <td colSpan={10} className="py-10 text-center">
                  <div className="space-y-3">
                    <p className="text-error text-sm">
                      {(error as any)?.response?.data?.message ||
                        "Failed to load orders."}
                    </p>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => refetch()}
                    >
                      Retry
                    </button>
                  </div>
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="py-10 text-center text-sm opacity-70"
                >
                  {search.trim() || status || paymentStatus
                    ? "No orders found matching your filters."
                    : "No orders placed yet."}
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const isSelected = selectedIds.includes(order._id);
                const isUpdating = updatingId === order._id;

                return (
                  <tr key={order._id} className={isSelected ? "bg-base-200/50" : ""}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select order ${order.orderNumber}`}
                        className="checkbox checkbox-sm"
                        checked={isSelected}
                        onChange={() => toggleRow(order._id)}
                      />
                    </td>
                    <td>
                      <Link
                        href={`/dashboard/orders/${order._id}`}
                        className="font-semibold hover:underline block whitespace-nowrap"
                      >
                        {order.orderNumber}
                      </Link>
                      <span className="text-xs opacity-60">
                        {order.shippingAddress?.district || "—"}
                      </span>
                    </td>
                    <td>
                      <div className="min-w-36">
                        <div className="font-medium line-clamp-1">
                          {order.customer?.fullName || "—"}
                        </div>
                        <div className="text-xs opacity-60 truncate">
                          {order.customer?.phone || order.customer?.email || "—"}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">
                      <span className="font-medium">{order.totalItems}</span>{" "}
                      <span className="text-xs opacity-60">
                        {order.totalItems === 1 ? "item" : "items"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap font-medium">
                      <span className="font-hind-siliguri">৳</span>
                      {(order.total ?? 0).toLocaleString()}
                    </td>
                    <td>
                      <select
                        aria-label={`Payment status for ${order.orderNumber}`}
                        className={`select select-xs rounded-full font-medium capitalize w-28 ${
                          PAYMENT_STATUS_SELECT_CLASSES[order.paymentStatus] ||
                          ""
                        }`}
                        value={order.paymentStatus}
                        disabled={isUpdating}
                        onChange={(e) =>
                          statusMutation.mutate({
                            id: order._id,
                            payload: {
                              paymentStatus: e.target.value as PaymentStatus,
                            },
                          })
                        }
                      >
                        <option value="unpaid">Unpaid</option>
                        <option value="paid">Paid</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Order status for ${order.orderNumber}`}
                        className={`select select-xs rounded-full font-medium capitalize w-32 ${
                          ORDER_STATUS_SELECT_CLASSES[order.orderStatus] || ""
                        }`}
                        value={order.orderStatus}
                        disabled={isUpdating}
                        onChange={(e) =>
                          statusMutation.mutate({
                            id: order._id,
                            payload: {
                              orderStatus: e.target.value as OrderStatus,
                            },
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
                    </td>
                    <td className="whitespace-nowrap">
                      {order.courier?.consignmentId ? (
                        <div className="flex items-center gap-1.5">
                          <span className="badge badge-sm badge-outline capitalize">
                            {(order.courier.status || "booked").replace(
                              /_/g,
                              " ",
                            )}
                          </span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs btn-square"
                            title="Sync Steadfast status"
                            disabled={isUpdating}
                            onClick={async () => {
                              setUpdatingId(order._id);
                              try {
                                await syncOrderCourierStatus(order._id);
                                toast.success("Courier status synced");
                                queryClient.invalidateQueries({
                                  queryKey: ["orders"],
                                });
                              } catch (err: any) {
                                toast.error(
                                  err?.response?.data?.message ||
                                    "Failed to sync",
                                );
                              } finally {
                                setUpdatingId(null);
                              }
                            }}
                          >
                            <LuRefreshCw
                              className={`size-3.5 ${isUpdating ? "animate-spin" : ""}`}
                            />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-xs btn-outline btn-primary rounded-full gap-1"
                          disabled={isUpdating}
                          onClick={async () => {
                            setUpdatingId(order._id);
                            try {
                              const res = await bookOrderWithSteadfast(
                                order._id,
                              );
                              toast.success(
                                res.message || "Booked with Steadfast",
                              );
                              queryClient.invalidateQueries({
                                queryKey: ["orders"],
                              });
                            } catch (err: any) {
                              toast.error(
                                err?.response?.data?.message ||
                                  "Booking failed",
                              );
                            } finally {
                              setUpdatingId(null);
                            }
                          }}
                        >
                          <LuTruck className="size-3" /> Send
                        </button>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {formatOrderDate(order.createdAt)}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/orders/${order._id}`}
                          className="btn btn-square btn-ghost btn-sm"
                          aria-label={`View order ${order.orderNumber}`}
                        >
                          <LuEye />
                        </Link>
                        <Link
                          href={`/dashboard/orders/${order._id}/edit`}
                          className="btn btn-square btn-ghost btn-sm"
                          aria-label={`Edit order ${order.orderNumber}`}
                        >
                          <LuPencil />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-square btn-error btn-sm"
                          aria-label={`Delete order ${order.orderNumber}`}
                          onClick={() => openSingleDeleteModal(order)}
                        >
                          <LuTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <span className="text-sm opacity-70">
          {pagination
            ? pagination.totalCount > 0
              ? `Showing ${pagination.from} to ${pagination.to} of ${pagination.totalCount} Orders`
              : "Showing 0 Orders"
            : "Loading orders..."}
        </span>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          disabled={isLoading || isFetching}
        />
      </div>

      <OrdersBulkBar
        selectedIds={selectedIds}
        onClearSelection={() => setSelectedIds([])}
        onRequestBulkDelete={openBulkDeleteModal}
      />

      <OrderDeleteModal
        ref={deleteModalRef}
        order={orderToDelete}
        bulkIds={orderToDelete ? [] : selectedIds}
        onDeleted={handleDeleted}
        onCancel={() => setOrderToDelete(null)}
      />
    </div>
  );
};

export default OrdersTable;
