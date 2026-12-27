"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  deleteBlogCategory,
  type BlogCategory,
} from "@/api/blogCategories";

interface BlogCategoryDeleteModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  category: BlogCategory | null;
  onDeleted?: () => void;
  onCancel?: () => void;
}

const BlogCategoryDeleteModal = ({
  ref,
  category,
  onDeleted,
  onCancel,
}: BlogCategoryDeleteModalProps) => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBlogCategory(id),
    onSuccess: () => {
      toast.success("Blog category deleted");
      ref.current?.close();
      onDeleted?.();
      queryClient.invalidateQueries({ queryKey: ["blog-categories"] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Failed to delete blog category",
      );
    },
  });

  const isDeleting = deleteMutation.isPending;

  const handleClose = () => {
    if (isDeleting) return;
    ref.current?.close();
    onCancel?.();
  };

  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={(e) => {
        if (isDeleting) e.preventDefault();
        else onCancel?.();
      }}
    >
      <div className="modal-box">
        <h3 className="font-bold text-lg text-error">Delete Blog Category?</h3>
        <p className="py-3 text-sm opacity-80">
          Are you sure you want to delete{" "}
          <strong>{category?.name || "this category"}</strong>? This action
          cannot be undone.
        </p>
        <div className="modal-action">
          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className="btn btn-ghost btn-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting || !category}
            onClick={() => category && deleteMutation.mutate(category._id)}
            className="btn btn-error btn-sm text-white"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button
          type="submit"
          disabled={isDeleting}
          onClick={() => onCancel?.()}
        >
          close
        </button>
      </form>
    </dialog>
  );
};

export default BlogCategoryDeleteModal;
