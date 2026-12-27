"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteBlog, type DashboardBlog } from "@/api/blogs";

interface BlogDeleteModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  blog: DashboardBlog | null;
  onDeleted?: () => void;
  onCancel?: () => void;
}

const BlogDeleteModal = ({
  ref,
  blog,
  onDeleted,
  onCancel,
}: BlogDeleteModalProps) => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBlog(id),
    onSuccess: () => {
      toast.success("Blog deleted");
      ref.current?.close();
      onDeleted?.();
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to delete blog");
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
        if (isDeleting) {
          e.preventDefault();
        } else {
          onCancel?.();
        }
      }}
    >
      <div className="modal-box">
        <h3 className="font-bold text-lg text-error">Delete Blog Post?</h3>
        <p className="py-3 text-sm opacity-80">
          Are you sure you want to delete{" "}
          <strong>{blog?.title || "this blog"}</strong>? This will also remove
          its cover image from Cloudinary.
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
            disabled={isDeleting || !blog}
            onClick={() => blog && deleteMutation.mutate(blog._id)}
            className="btn btn-error btn-sm text-white"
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

export default BlogDeleteModal;
