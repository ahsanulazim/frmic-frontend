"use client";
import SocialLogin from "@/components/auth/SocialLogin";
import { loginSchema } from "@/schema/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  LuChevronRight,
  LuEye,
  LuEyeClosed,
  LuKey,
  LuMail,
} from "react-icons/lu";
import z from "zod";

type LoginFormData = z.infer<typeof loginSchema>;

const Login = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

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

  const onSubmit: SubmitHandler<LoginFormData> = (data) => {
    console.log(data);
  };

  return (
    <form
      className="fieldset bg-orange-50 border-orange-50 rounded-box max-w-sm w-full border p-5 mx-auto"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex items-center justify-center">
        <span
          title="Frmic by Jonaki Studio"
          className="flex items-center gap-1.5 text-3xl font-bold"
        >
          <Image
            src="/brand/logo.svg"
            alt="Frmic Logo"
            width={50}
            height={50}
          />
          Frmic
        </span>
      </div>
      <h1 className="text-center font-bold text-xl">Sign in</h1>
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
      <button type="submit" className="btn btn-brand-primary mt-4">
        Login <LuChevronRight />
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

export default Login;
