"use client";

import { api } from "@/axios/axios";
import type { UserData } from "@/context/UserProvider";
import { auth } from "@/firebase/firebase.config";
import { getDefaultRouteForRole } from "@/lib/auth-role";
import { clearServerSession, createServerSession } from "@/lib/auth-session";
import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "firebase/auth";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LuChevronRight, LuLogOut, LuMailCheck, LuRefreshCw } from "react-icons/lu";
import { toast } from "sonner";

type VerifyEmailFormProps = {
  email: string;
};

const OTP_LENGTH = 6;

const VerifyEmailForm = ({ email }: VerifyEmailFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState<number>(
    searchParams.get("sent") === "1" ? 60 : 0,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const hasAutoSentRef = useRef(false);

  const sendOtp = useCallback(async (isInitialAutoSend = false) => {
    setIsResending(true);
    setErrorMsg(null);
    try {
      const { data } = await api.post<{
        status?: string;
        alreadyVerified?: boolean;
        resendAfterSeconds?: number;
      }>("/api/auth/send-verification-otp");

      if (data.alreadyVerified) {
        router.refresh();
        return;
      }

      setCooldown(data.resendAfterSeconds ?? 60);
      if (!isInitialAutoSend) {
        toast.success("A new 6-digit code has been sent to your email.");
      }
    } catch (error: any) {
      const retryAfter = error?.response?.data?.retryAfterSeconds;
      if (typeof retryAfter === "number" && retryAfter > 0) {
        setCooldown(retryAfter);
      }
      const message =
        error?.response?.data?.message ||
        "Failed to send verification code. Please try again.";
      if (!isInitialAutoSend) {
        setErrorMsg(message);
        toast.error(message);
      }
    } finally {
      setIsResending(false);
    }
  }, [router]);

  useEffect(() => {
    if (searchParams.get("sent") !== "1" && !hasAutoSentRef.current) {
      hasAutoSentRef.current = true;
      void sendOtp(true);
    }
  }, [searchParams, sendOtp]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const nextDigits = [...digits];
      for (let i = 0; i < OTP_LENGTH - index && i < cleaned.length; i++) {
        nextDigits[index + i] = cleaned[i];
      }
      setDigits(nextDigits);
      const focusIdx = Math.min(index + cleaned.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      setErrorMsg(null);
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    setErrorMsg(null);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;

    const nextDigits = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < pasted.length; i++) {
      nextDigits[i] = pasted[i];
    }
    setDigits(nextDigits);
    setErrorMsg(null);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length !== OTP_LENGTH) {
      setErrorMsg("Please enter all 6 digits.");
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);
    try {
      const { data } = await api.post<{ user: UserData }>(
        "/api/auth/verify-email-otp",
        { otp },
      );

      if (auth.currentUser) {
        await createServerSession(auth.currentUser, true).catch(() => {});
      }

      queryClient.setQueriesData<UserData>(
        { queryKey: ["currentUser"] },
        data.user,
      );

      toast.success("Email verified successfully!");
      router.replace(getDefaultRouteForRole(data.user.role));
      router.refresh();
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "Verification failed. Please check the code and try again.";
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth).catch(() => {});
    await clearServerSession().catch(() => {});
    queryClient.removeQueries({ queryKey: ["currentUser"] });
    router.replace("/login");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="fieldset bg-orange-50 border-orange-50 rounded-box max-w-sm w-full border p-5 mx-auto"
    >
      <div className="flex items-center justify-center">
        <span
          title="Framic by Jonaki Studio"
          className="flex items-center gap-1.5 text-3xl font-bold"
        >
          <Image
            src="/brand/logo.svg"
            alt="Framic Logo"
            width={50}
            height={50}
          />
          Framic
        </span>
      </div>

      <div className="text-center space-y-1 mt-1">
        <div className="flex justify-center text-brand-primary">
          <LuMailCheck className="size-7" />
        </div>
        <h1 className="font-bold text-xl">Verify your email</h1>
        <p className="text-xs text-base-content/70">
          We sent a 6-digit code to{" "}
          <span className="font-semibold text-base-content">{email}</span>
        </p>
      </div>

      {errorMsg && (
        <div role="alert" className="alert alert-error text-xs py-2 mt-2">
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 my-4">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={digit}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            aria-label={`Digit ${idx + 1}`}
            className="input input-bordered w-11 h-12 text-center text-lg font-bold bg-white focus:border-brand-primary focus:outline-none"
          />
        ))}
      </div>

      <button
        type="submit"
        disabled={isVerifying}
        className={`btn ${isVerifying ? "" : "btn-brand-primary"} w-full`}
      >
        {isVerifying ? (
          <span className="loading loading-spinner"></span>
        ) : (
          <>
            Verify &amp; Continue <LuChevronRight />
          </>
        )}
      </button>

      <div className="flex items-center justify-between mt-3 text-xs">
        <button
          type="button"
          onClick={() => sendOtp(false)}
          disabled={isResending || cooldown > 0}
          className="link link-hover font-semibold text-brand-primary flex items-center gap-1 disabled:opacity-50 disabled:no-underline cursor-pointer"
        >
          <LuRefreshCw className={`size-3.5 ${isResending ? "animate-spin" : ""}`} />
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="link link-hover text-base-content/70 flex items-center gap-1 cursor-pointer"
        >
          <LuLogOut className="size-3.5" />
          Use another account
        </button>
      </div>
    </form>
  );
};

export default VerifyEmailForm;
