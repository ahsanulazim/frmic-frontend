"use client";

import LoginForm from "@/components/auth/LoginForm";
import { useEffect, useId, useRef } from "react";
import { LuX } from "react-icons/lu";

type CheckoutLoginModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CheckoutLoginModal = ({ isOpen, onClose }: CheckoutLoginModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    if ("closedBy" in HTMLDialogElement.prototype) {
      return () => {
        dialog.removeEventListener("close", handleClose);
      };
    }

    // Fallback for browsers without native <dialog closedby="any"> support
    const isOutsideDialog = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutsideDialog(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutsideDialog(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-orange-100 bg-orange-50 p-0 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-xs"
    >
      <div className="relative">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close login modal"
          className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 z-10 text-base-content/70 hover:text-base-content"
        >
          <LuX className="size-4" />
        </button>

        <LoginForm
          headingId={headingId}
          onSuccess={() => dialogRef.current?.close()}
          className="fieldset bg-orange-50 rounded-2xl w-full p-6"
        />
      </div>
    </dialog>
  );
};

export default CheckoutLoginModal;
