"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  bulkDeleteOrders,
  deleteOrder,
  type DashboardOrder,
} from "@/api/orders";

interface OrderDeleteModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  order: DashboardOrder | null;
  bulkIds?: string[];
  onDeleted?: () => void;
  onCancel?: () => void;
}

const OrderDeleteModal = ({
  ref,
  order,
  bulkIds = [],
  onDeleted,
  onCancel,
}: OrderDeleteModalProps) => {
  const queryClient = useQueryClient();
  const isBulk = !order && bulkIds.length > 0;

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (order) {
        return deleteOrder(order._id);
      }
      return bulkDeleteOrders(bulkIds);
    },
    onSuccess: (res) => {
      toast.success(
        res.message ||
          (isBulk
            ? `${bulkIds.length} order(s) deleted`
            : "Order deleted successfully"),
      );
      ref.current?.close();
      onDeleted?.();
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to delete order(s)";
      toast.error(message);
    },
  });

  const isDeleting = deleteMutation.isPending;

  const handleClose = () => {
    if (isDeleting) return;
    ref.current?.close();
    onCancel?.();
  };

  const handleConfirm = () => {
    if ((!order && bulkIds.length === 0) || isDeleting) return;
    deleteMutation.mutate();
  };

  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={(e) => {
        if (isDeleting) {
          e.preventDefault();
        } else {
          onCancel?.();
        }
      }}
    >
      <div className="modal-box">
        <h3 className="font-bold text-lg text-error">
          {isBulk ? `Delete ${bulkIds.length} Orders` : "Delete Order"}
        </h3>
        <p className="py-4 text-sm">
          {isBulk ? (
            <>
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold">{bulkIds.length}</span> selected
              order(s)? This action cannot be undone.
            </>
          ) : (
            <>
              Are you sure you want to delete order{" "}
              <span className="font-semibold">
                {order?.orderNumber || "this order"}
              </span>
              {order?.customer?.fullName ? (
                <span className="opacity-70">
                  {" "}
                  ({order.customer.fullName})
                </span>
              ) : null}
              ? This action will permanently remove the order and cannot be
              undone.
            </>
          )}
        </p>
        <div className="modal-action">
          <button
            type="button"
            className="btn"
            onClick={handleClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-error"
            onClick={handleConfirm}
            disabled={isDeleting || (!order && bulkIds.length === 0)}
          >
            {isDeleting ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button
          type="button"
          onClick={handleClose}
          disabled={isDeleting}
          aria-label="Close modal"
        >
          close
        </button>
      </form>
    </dialog>
  );
};

export default OrderDeleteModal;
