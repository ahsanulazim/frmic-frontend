"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { LuShieldCheck, LuX } from "react-icons/lu";

const OTP_LENGTH = 6;

type CheckoutOtpModalProps = {
  isOpen: boolean;
  phone: string;
  isVerifying: boolean;
  isResending: boolean;
  resendCooldown: number;
  expiresIn: number;
  errorMessage: string | null;
  onClose: () => void;
  onVerify: (otp: string) => void;
  onResend: () => void;
};

const formatTimer = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const CheckoutOtpModal = ({
  isOpen,
  phone,
  isVerifying,
  isResending,
  resendCooldown,
  expiresIn,
  errorMessage,
  onClose,
  onVerify,
  onResend,
}: CheckoutOtpModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const headingId = useId();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      setDigits(Array(OTP_LENGTH).fill(""));
      dialog.showModal();
      requestAnimationFrame(() => {
        inputRefs.current[0]?.focus();
      });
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
    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [onClose]);

  const handleChange = (index: number, rawValue: string) => {
    const clean = rawValue.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    // Handle multi-digit input (e.g. mobile SMS autofill)
    if (clean.length > 1) {
      const next = [...digits];
      for (let i = 0; i < OTP_LENGTH - index && i < clean.length; i++) {
        next[index + i] = clean[i];
      }
      setDigits(next);
      const focusIdx = Math.min(index + clean.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    const next = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < OTP_LENGTH && i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const otpValue = digits.join("");
  const isComplete = otpValue.length === OTP_LENGTH;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete || isVerifying) return;
    onVerify(otpValue);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      className="modal modal-middle backdrop:bg-black/50 backdrop:backdrop-blur-xs"
    >
      <div className="modal-box max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => !isVerifying && dialogRef.current?.close()}
          disabled={isVerifying}
          aria-label="Close OTP modal"
          className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-base-content/70 hover:text-base-content"
        >
          <LuX className="size-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
            <LuShieldCheck className="size-6" />
          </div>
          <h2 id={headingId} className="text-xl font-bold text-base-content">
            Verify Your Phone Number
          </h2>
          <p className="mt-1.5 text-sm text-base-content/70">
            Enter the 6-digit OTP sent to{" "}
            <span className="font-semibold text-base-content">{phone}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <div
            className="flex items-center justify-center gap-2 sm:gap-2.5"
            role="group"
            aria-label="6-digit OTP input"
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                disabled={isVerifying}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                aria-label={`OTP digit ${index + 1}`}
                className={`input input-bordered h-12 w-11 sm:w-12 rounded-xl text-center text-lg font-bold focus:border-brand-primary focus:outline-none ${
                  errorMessage ? "input-error" : ""
                }`}
              />
            ))}
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="mt-3 text-center text-xs font-medium text-error"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between text-xs text-base-content/65">
            <span>
              {expiresIn > 0 ? (
                <>
                  Expires in{" "}
                  <strong className="text-base-content">
                    {formatTimer(expiresIn)}
                  </strong>
                </>
              ) : (
                <span className="text-error font-medium">OTP expired</span>
              )}
            </span>

            <button
              type="button"
              onClick={() => {
                setDigits(Array(OTP_LENGTH).fill(""));
                onResend();
              }}
              disabled={resendCooldown > 0 || isResending || isVerifying}
              className="link link-hover font-semibold text-brand-primary disabled:pointer-events-none disabled:opacity-50"
            >
              {isResending
                ? "Sending..."
                : resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend OTP"}
            </button>
          </div>

          <button
            type="submit"
            disabled={!isComplete || isVerifying || expiresIn <= 0}
            className={`btn mt-5 w-full rounded-full ${!isComplete || isVerifying || expiresIn <= 0 ? "" : "bg-brand-primary text-white hover:bg-brand-primary/90"} `}
          >
            {isVerifying ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Verifying &amp; Confirming...
              </>
            ) : (
              "Verify & Confirm Order"
            )}
          </button>
        </form>
      </div>
    </dialog>
  );
};

export default CheckoutOtpModal;
