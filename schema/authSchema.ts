import z from "zod";

export const loginSchema = z.object({
  email: z.email().min(1, "Please Enter an Email Address"),
  password: z.string().nonempty("Please Enter your Password"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .nonempty("Please Enter your full Name")
    .min(3, "Name should be minimum 3 characters"),
  email: z.email().min(1, "Please Enter an Email Address"),
  password: z
    .string()
    .nonempty("Please Enter your Password")
    .min(6, "Password must be at least 6 characters"),
});

export const ResetPasswordSchema = z.object({
  email: z.email().min(1, "Please Enter an Email Address"),
});
