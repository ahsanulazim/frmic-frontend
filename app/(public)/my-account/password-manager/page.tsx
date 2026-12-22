"use client";

import { useState, type FormEvent } from "react";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  updatePassword,
} from "firebase/auth";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { toast } from "sonner";
import { auth } from "@/firebase/firebase.config";

const PasswordManagerPage = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleForgotPassword = async () => {
    const email = auth.currentUser?.email;
    if (!email) {
      toast.error("No email found for your account.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success(`Password reset link sent to ${email}`);
    } catch {
      toast.error("Failed to send password reset email.");
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      toast.error("Please log in again to update your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword,
      );
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully.");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to update password.";
      if (message.includes("wrong-password") || message.includes("invalid-credential")) {
        toast.error("Current password is incorrect.");
      } else {
        toast.error("Could not update password. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
      <div className="space-y-1.5">
        <label
          htmlFor="current-password"
          className="text-sm font-medium text-base-content block"
        >
          Password *
        </label>
        <div className="relative">
          <input
            id="current-password"
            type={showCurrent ? "text" : "password"}
            placeholder="Enter Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="input w-full rounded-full border-base-300 bg-base-100 pl-5 pr-12 text-sm focus:outline-none focus:border-brand-primary"
            required
          />
          <button
            type="button"
            aria-label={showCurrent ? "Hide password" : "Show password"}
            onClick={() => setShowCurrent((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/60 hover:text-base-content cursor-pointer"
          >
            {showCurrent ? (
              <LuEye className="size-4" />
            ) : (
              <LuEyeOff className="size-4" />
            )}
          </button>
        </div>
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs sm:text-sm font-medium text-brand-primary underline hover:opacity-80 cursor-pointer"
          >
            Forgot Password?
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="new-password"
          className="text-sm font-medium text-base-content block"
        >
          New Password
        </label>
        <div className="relative">
          <input
            id="new-password"
            type={showNew ? "text" : "password"}
            placeholder="Enter Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input w-full rounded-full border-base-300 bg-base-100 pl-5 pr-12 text-sm focus:outline-none focus:border-brand-primary"
            required
          />
          <button
            type="button"
            aria-label={showNew ? "Hide new password" : "Show new password"}
            onClick={() => setShowNew((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/60 hover:text-base-content cursor-pointer"
          >
            {showNew ? (
              <LuEye className="size-4" />
            ) : (
              <LuEyeOff className="size-4" />
            )}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirm-new-password"
          className="text-sm font-medium text-base-content block"
        >
          Confirm New Password
        </label>
        <div className="relative">
          <input
            id="confirm-new-password"
            type={showConfirm ? "text" : "password"}
            placeholder="Enter Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input w-full rounded-full border-base-300 bg-base-100 pl-5 pr-12 text-sm focus:outline-none focus:border-brand-primary"
            required
          />
          <button
            type="button"
            aria-label={
              showConfirm ? "Hide confirm password" : "Show confirm password"
            }
            onClick={() => setShowConfirm((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/60 hover:text-base-content cursor-pointer"
          >
            {showConfirm ? (
              <LuEye className="size-4" />
            ) : (
              <LuEyeOff className="size-4" />
            )}
          </button>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-brand-primary rounded-full px-7 font-medium"
        >
          {isSubmitting ? "Updating..." : "Update Password"}
        </button>
      </div>
    </form>
  );
};

export default PasswordManagerPage;
