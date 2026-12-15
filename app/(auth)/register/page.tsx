"use client";

import SocialLogin from "@/components/auth/SocialLogin";
import { registerSchema } from "@/schema/authSchema";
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
  LuUser,
} from "react-icons/lu";
import z from "zod";

type RegisterFormData = z.infer<typeof registerSchema>;

const Register = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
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

  const onSubmit: SubmitHandler<RegisterFormData> = (data) => {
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

      <button type="submit" className="btn btn-brand-primary mt-4">
        Register <LuChevronRight />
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

export default Register;
