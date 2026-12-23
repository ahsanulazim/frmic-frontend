"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { sendEmailVerification, verifyBeforeUpdateEmail } from "firebase/auth";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  LuBadgeCheck,
  LuCircleAlert,
  LuLoaderCircle,
  LuMailCheck,
  LuPencil,
  LuRefreshCw,
} from "react-icons/lu";
import { toast } from "sonner";
import { z } from "zod";
import { updateMyProfile, uploadAvatarToCloudinary } from "@/api/users";
import { api } from "@/axios/axios";
import { useAuth } from "@/context/AuthProvider";
import { useUser } from "@/context/UserProvider";

const personalInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name is too long"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        (val.length >= 10 && val.length <= 20 && /^[+\d\s()-]+$/.test(val)),
      "Please enter a valid phone number",
    ),
});

type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;

const inputBaseClass =
  "input input-bordered w-full rounded-full h-12 px-5 bg-base-100 text-sm focus:outline-none focus:border-brand-primary transition-colors";

const PersonalInformationPage = () => {
  const { user, setUser, refreshUser } = useUser();
  const { user: firebaseUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [isRefreshingVerification, setIsRefreshingVerification] =
    useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
    mode: "onTouched",
    defaultValues: {
      name: user.name ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
    },
  });

  useEffect(() => {
    reset({
      name: user.name ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
    });
  }, [user.name, user.email, user.phone, reset]);

  const avatarUrl = user.avatar || firebaseUser?.photoURL || "";
  const avatarInitial = (user.name?.trim().charAt(0) || "U").toUpperCase();

  const updateProfileMutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (res) => {
      setUser(res.user);
    },
  });

  const handleAvatarChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile image must be under 5MB.");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const uploaded = await uploadAvatarToCloudinary(file);
      const res = await updateProfileMutation.mutateAsync({
        avatar: uploaded.url,
        avatarPublicId: uploaded.publicId,
      });
      setUser(res.user);
      toast.success("Profile photo updated.");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Could not upload profile photo. Please try again.",
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSendCurrentVerification = async () => {
    if (!firebaseUser) {
      toast.error("Please wait for authentication to load and try again.");
      return;
    }
    setIsSendingVerification(true);
    try {
      await sendEmailVerification(firebaseUser);
      setVerificationSent(true);
      toast.success(
        `Verification email sent to ${user.email}. Check your inbox.`,
      );
    } catch (error: any) {
      if (error?.code === "auth/too-many-requests") {
        toast.error(
          "Too many requests. Please wait a bit before trying again.",
        );
      } else {
        toast.error("Could not send verification email. Please try again.");
      }
    } finally {
      setIsSendingVerification(false);
    }
  };

  const handleRefreshVerificationStatus = async () => {
    if (!firebaseUser) return;
    setIsRefreshingVerification(true);
    try {
      await firebaseUser.reload();
      const idToken = await firebaseUser.getIdToken(true);
      await api.post("/api/auth/session", { idToken });
      const updated = await refreshUser();
      if (updated) {
        if (pendingEmail && updated.email.toLowerCase() === pendingEmail) {
          setPendingEmail(null);
          setVerificationSent(false);
          toast.success("Your new email has been verified and updated.");
        } else if (updated.emailVerified) {
          setVerificationSent(false);
          toast.success("Email verification status confirmed.");
        } else {
          toast.info(
            "Email is not verified yet. Please click the link in your inbox.",
          );
        }
      }
    } catch {
      toast.error("Could not refresh verification status. Please try again.");
    } finally {
      setIsRefreshingVerification(false);
    }
  };

  useEffect(() => {
    if (!firebaseUser || (!pendingEmail && !verificationSent)) return;

    const syncOnFocus = async () => {
      try {
        await firebaseUser.reload();
        const emailMatchesPending =
          pendingEmail &&
          firebaseUser.email?.toLowerCase() === pendingEmail &&
          firebaseUser.emailVerified;
        const currentVerified =
          verificationSent && !pendingEmail && firebaseUser.emailVerified;

        if (!emailMatchesPending && !currentVerified) return;

        const idToken = await firebaseUser.getIdToken(true);
        await api.post("/api/auth/session", { idToken });
        const updated = await refreshUser();
        if (updated) {
          setPendingEmail(null);
          setVerificationSent(false);
          toast.success(
            emailMatchesPending
              ? "Your new email has been verified and updated."
              : "Email verification status confirmed.",
          );
        }
      } catch {
        // Silent fallback; user can still click "I've verified it"
      }
    };

    window.addEventListener("focus", syncOnFocus);
    return () => window.removeEventListener("focus", syncOnFocus);
  }, [firebaseUser, pendingEmail, verificationSent, refreshUser]);

  const onSubmit: SubmitHandler<PersonalInfoFormData> = async (formData) => {
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const normalizedNewEmail = formData.email.trim().toLowerCase();
    const currentEmail = user.email.trim().toLowerCase();

    const profileChanged =
      trimmedName !== (user.name ?? "").trim() ||
      trimmedPhone !== (user.phone ?? "").trim();
    const emailChanged = normalizedNewEmail !== currentEmail;

    if (!profileChanged && !emailChanged) {
      toast.info("No changes to save.");
      return;
    }

    if (profileChanged) {
      try {
        await updateProfileMutation.mutateAsync({
          name: trimmedName,
          phone: trimmedPhone,
        });
        toast.success("Personal information updated.");
      } catch (error: any) {
        toast.error(
          error?.response?.data?.message ||
            "Could not update personal information.",
        );
        return;
      }
    }

    if (emailChanged) {
      if (!firebaseUser) {
        toast.error("Authentication session not ready. Please try again.");
        return;
      }
      try {
        await verifyBeforeUpdateEmail(firebaseUser, normalizedNewEmail);
        setPendingEmail(normalizedNewEmail);
        toast.success(
          `Verification link sent to ${normalizedNewEmail}. Confirm it in your inbox to update your email.`,
        );
      } catch (error: any) {
        if (error?.code === "auth/requires-recent-login") {
          toast.error(
            "For security, please log out and log back in before changing your email.",
          );
        } else if (error?.code === "auth/email-already-in-use") {
          toast.error("This email is already in use by another account.");
        } else if (error?.code === "auth/invalid-email") {
          toast.error("Please enter a valid email address.");
        } else {
          toast.error(
            error?.message || "Could not start email verification. Try again.",
          );
        }
      }
    }
  };

  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 p-6 sm:p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* Avatar Section */}
        <div className="flex items-center gap-5">
          <div className="relative size-24 sm:size-28 shrink-0">
            <div className="size-full rounded-full overflow-hidden border-2 border-base-200 bg-brand-primary/10 flex items-center justify-center">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={user.name || "Profile picture"}
                  fill
                  sizes="112px"
                  className="object-cover rounded-full"
                />
              ) : (
                <span className="text-3xl sm:text-4xl font-bold text-brand-primary select-none">
                  {avatarInitial}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              aria-label="Change profile photo"
              title="Change profile photo"
              className="absolute bottom-0 right-0 size-8 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white border-2 border-base-100 flex items-center justify-center shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isUploadingAvatar ? (
                <LuLoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <LuPencil className="size-3.5" />
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-base-content">
              {user.name}
            </h2>
            <p className="text-xs sm:text-sm text-base-content/60">
              Click the edit icon to upload a new profile photo (max 5MB).
            </p>
          </div>
        </div>

        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-base-content mb-2">
            Full Name <span className="text-error">*</span>
          </label>
          <input
            type="text"
            placeholder="Enter your full name"
            className={`${inputBaseClass} ${
              errors.name ? "border-error focus:border-error" : ""
            }`}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-error text-xs mt-1.5 pl-3">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label className="text-sm font-medium text-base-content">
              Email <span className="text-error">*</span>
            </label>

            <div className="flex items-center gap-2">
              {user.emailVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/15 text-success px-2.5 py-0.5 text-xs font-medium">
                  <LuBadgeCheck className="size-3.5" />
                  Verified
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 text-warning px-2.5 py-0.5 text-xs font-medium">
                    <LuCircleAlert className="size-3.5" />
                    Unverified
                  </span>
                  <button
                    type="button"
                    onClick={handleSendCurrentVerification}
                    disabled={isSendingVerification}
                    className="text-xs font-medium text-brand-primary hover:underline cursor-pointer disabled:opacity-60"
                  >
                    {isSendingVerification
                      ? "Sending..."
                      : "Send verification link"}
                  </button>
                </>
              )}
            </div>
          </div>

          <input
            type="email"
            placeholder="example@gmail.com"
            className={`${inputBaseClass} ${
              errors.email ? "border-error focus:border-error" : ""
            }`}
            {...register("email")}
          />

          {errors.email && (
            <p className="text-error text-xs mt-1.5 pl-3">
              {errors.email.message}
            </p>
          )}

          {pendingEmail || (verificationSent && !user.emailVerified) ? (
            <div className="mt-2.5 rounded-xl border border-brand-secondary/40 bg-brand-secondary/10 px-4 py-3 text-xs text-base-content flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LuMailCheck className="size-4 text-brand-primary shrink-0" />
                <span>
                  Verification link sent to{" "}
                  <strong className="font-semibold">
                    {pendingEmail ?? user.email}
                  </strong>
                  . Confirm it in your inbox to{" "}
                  {pendingEmail ? "complete the change." : "verify your email."}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRefreshVerificationStatus}
                disabled={isRefreshingVerification}
                className="inline-flex items-center gap-1.5 font-medium text-brand-primary hover:underline cursor-pointer disabled:opacity-60"
              >
                <LuRefreshCw
                  className={`size-3.5 ${
                    isRefreshingVerification ? "animate-spin" : ""
                  }`}
                />
                I&apos;ve verified it
              </button>
            </div>
          ) : (
            <p className="text-xs text-base-content/55 mt-1.5 pl-3">
              Changing your email requires confirming a verification link sent
              to the new address.
            </p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-base-content mb-2">
            Phone
          </label>
          <input
            type="tel"
            placeholder="+880 1XXX-XXXXXX"
            className={`${inputBaseClass} ${
              errors.phone ? "border-error focus:border-error" : ""
            }`}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-error text-xs mt-1.5 pl-3">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={updateProfileMutation.isPending}
            className={`btn ${!updateProfileMutation.isPending ? "btn-brand-primary" : ""} rounded-full px-8 h-12 text-sm font-medium`}
          >
            {updateProfileMutation.isPending && (
              <LuLoaderCircle className="size-4 animate-spin" />
            )}
            Update Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonalInformationPage;
