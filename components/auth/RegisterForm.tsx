"use client";

import { api } from "@/axios/axios";
import SocialLogin from "@/components/auth/SocialLogin";
import type { UserData } from "@/context/UserProvider";
import { auth } from "@/firebase/firebase.config";
import { clearServerSession, createServerSession } from "@/lib/auth-session";
import { registerSchema } from "@/schema/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { createUserWithEmailAndPassword } from "firebase/auth";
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
  LuUser,
} from "react-icons/lu";
import { toast } from "sonner";
import z from "zod";

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterForm = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    setIsLoading(true);
    let createdFirebaseUser: Awaited<
      ReturnType<typeof createUserWithEmailAndPassword>
    >["user"] | null = null;

    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password,
      );
      createdFirebaseUser = cred.user;
      await createServerSession(cred.user);
      const { data: created } = await api.post<{ user: UserData }>(
        "/api/users/create-user",
        { name: data.name },
      );
      queryClient.setQueryData(["currentUser", cred.user.uid], created.user);

      let otpSent = false;
      try {
        await api.post("/api/auth/send-verification-otp");
        otpSent = true;
      } catch {
        // VerifyEmailForm will retry sending on mount if initial send fails
      }
      toast.success("Account created! Please verify your email.");
      router.replace(otpSent ? "/verify-email?sent=1" : "/verify-email");
      router.refresh();
    } catch (error: any) {
      if (createdFirebaseUser) {
        await createdFirebaseUser.delete().catch(() => {});
        await clearServerSession().catch(() => {});
      }
      //console.error(error.code);
      toast.error(
        error.code === "auth/email-already-in-use"
          ? "Email Already in Use"
          : "Registration Failed!",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      className="fieldset bg-orange-50 border-orange-50 rounded-box max-w-sm w-full border p-5 mx-auto"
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
      <h1 className="text-center font-bold text-xl">Sign up</h1>
      <label className="label">
        Full Name<span className="text-red-600">*</span>
      </label>
      <label className={`input w-full ${errors.name && "input-error"}`}>
        <LuUser className="opacity-50" />
        <input type="text" placeholder="ex: Md Rahim" {...register("name")} />
      </label>
      {errors.name && <p className="text-error">{errors.name.message}</p>}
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
            Register <LuChevronRight />
          </>
        )}
      </button>
      <p>
        Already have an account?{" "}
        <Link href="/login" className="link font-bold text-brand-primary">
          Sign in
        </Link>
      </p>
      <div className="divider">or</div>
      <SocialLogin />
    </form>
  );
};

export default RegisterForm;
