"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteUser, type DashboardUser } from "@/api/users";

interface UserDeleteModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  user: DashboardUser | null;
  onDeleted?: () => void;
  onCancel?: () => void;
}

const UserDeleteModal = ({
  ref,
  user,
  onDeleted,
  onCancel,
}: UserDeleteModalProps) => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: (res) => {
      toast.success(res.message || "User deleted successfully");
      ref.current?.close();
      onDeleted?.();
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to delete user";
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
    if (!user || isDeleting) return;
    deleteMutation.mutate(user._id);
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
        <h3 className="font-bold text-lg text-error">Delete User</h3>
        <p className="py-4 text-sm">
          Are you sure you want to delete{" "}
          <span className="font-semibold">{user?.name || "this user"}</span>
          {user?.email ? (
            <span className="opacity-70"> ({user.email})</span>
          ) : null}
          ? This action will permanently remove their account and cannot be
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
            disabled={isDeleting || !user}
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

export default UserDeleteModal;
