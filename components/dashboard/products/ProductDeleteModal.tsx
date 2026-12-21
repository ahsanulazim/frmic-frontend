"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteProduct, type DashboardProduct } from "@/api/products";

interface ProductDeleteModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  product: DashboardProduct | null;
  onDeleted?: () => void;
  onCancel?: () => void;
}

const ProductDeleteModal = ({
  ref,
  product,
  onDeleted,
  onCancel,
}: ProductDeleteModalProps) => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: (res) => {
      toast.success(res.message || "Product deleted successfully");
      ref.current?.close();
      onDeleted?.();
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to delete product";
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
    if (!product || isDeleting) return;
    deleteMutation.mutate(product._id);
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
        <h3 className="font-bold text-lg text-error">Delete Product</h3>
        <p className="py-4 text-sm">
          Are you sure you want to delete{" "}
          <span className="font-semibold">
            {product?.title || "this product"}
          </span>
          {product?.sku ? (
            <span className="opacity-70"> (SKU: {product.sku})</span>
          ) : null}
          ? This action will permanently remove the product and cannot be
          undone.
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
            disabled={isDeleting || !product}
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
        <button type="button" onClick={handleClose} disabled={isDeleting}>
          close
        </button>
      </form>
    </dialog>
  );
};

export default ProductDeleteModal;
