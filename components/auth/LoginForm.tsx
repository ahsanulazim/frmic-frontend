"use client";
import { api } from "@/axios/axios";
import SocialLogin from "@/components/auth/SocialLogin";
import type { UserData } from "@/context/UserProvider";
import { auth } from "@/firebase/firebase.config";
import { getDefaultRouteForRole } from "@/lib/auth-role";
import { createServerSession } from "@/lib/auth-session";
import { loginSchema } from "@/schema/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { signInWithEmailAndPassword } from "firebase/auth";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  LuChevronRight,
  LuEye,
  LuEyeClosed,
  LuKey,
  LuMail,
} from "react-icons/lu";
import { toast } from "sonner";
import z from "zod";

type LoginFormData = z.infer<typeof loginSchema>;

type LoginFormProps = {
  onSuccess?: (user: UserData) => void;
  headingId?: string;
  className?: string;
};

const LoginForm = ({ onSuccess, headingId, className }: LoginFormProps) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password,
      );
      await createServerSession(cred.user);
      const { data: meData } = await api.get<{ user: UserData }>("/api/users/me");
      queryClient.setQueryData(["currentUser", cred.user.uid], meData.user);

      if (!meData.user.emailVerified) {
        toast.info("Please verify your email to continue.");
        router.replace("/verify-email");
        router.refresh();
        return;
      }

      toast.success("Successfully Logged in!");
      if (onSuccess) {
        onSuccess(meData.user);
        router.refresh();
      } else {
        router.replace(getDefaultRouteForRole(meData.user.role));
        router.refresh();
      }
    } catch (error: any) {
      //console.error(error.code);
      const message =
        error.code === "auth/invalid-credential"
          ? "Email or Password Invalid"
          : "Cannot Login!";
      setAuthError(message);
      if (!onSuccess) {
        toast.error(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      className={
        className ??
        "fieldset bg-orange-50 border-orange-50 rounded-box max-w-sm w-full border p-5 mx-auto"
      }
      onSubmit={handleSubmit(onSubmit)}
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
      <h1 id={headingId} className="text-center font-bold text-xl">
        Sign in
      </h1>
      {authError && (
        <div role="alert" className="alert alert-error text-sm py-2.5 mt-1">
          <span>{authError}</span>
        </div>
      )}
      <label className="label">
        Email<span className="text-red-600">*</span>
      </label>
      <label className={`input w-full ${errors.email && "input-error"}`}>
        <LuMail className="opacity-50" />
        <input
          type="email"
          placeholder="ex: user@email.com"
          {...register("email")}
        />
      </label>
      {errors.email && <p className="text-error">{errors.email.message}</p>}

      <label className="label">
        Password<span className="text-red-600">*</span>
      </label>
      <label className={`input w-full ${errors.password && "input-error"}`}>
        <LuKey className="opacity-50" />
        <input
          type={isVisible ? "text" : "password"}
          placeholder="******"
          {...register("password")}
        />
        <button
          onClick={() => setIsVisible(!isVisible)}
          type="button"
          className="cursor-pointer"
        >
          {isVisible ? <LuEye /> : <LuEyeClosed />}
        </button>
      </label>
      {errors.password && (
        <p className="text-error">{errors.password.message}</p>
      )}
      <button
        type="submit"
        disabled={isLoading}
        className={`btn ${isLoading ? "" : "btn-brand-primary"} mt-4`}
      >
        {isLoading ? (
          <span className="loading loading-spinner"></span>
        ) : (
          <>
            Login <LuChevronRight />
          </>
        )}
      </button>
      <p>
        Don&apos;t have an account?{" "}
        <Link href="/register" className="link font-bold text-brand-primary">
          Sign Up
        </Link>
      </p>
      <div className="divider">or</div>
      <SocialLogin />
    </form>
  );
};

export default LoginForm;
