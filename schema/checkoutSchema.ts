import { z } from "zod";

const alternateAddressSchema = z.object({
  address: z.string().trim().optional(),
  district: z.string().trim().optional(),
  thana: z.string().trim().optional(),
});

export const checkoutSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name is required")
      .max(120, "Full name is too long"),
    companyName: z.string().trim().max(100, "Company name is too long").optional(),
    country: z.string().trim().min(1, "Country is required"),
    address: z
      .string()
      .trim()
      .min(5, "Please enter your house no, road no, village/area, etc.")
      .max(300, "Address is too long"),
    district: z.string().trim().min(1, "District is required"),
    thana: z.string().trim().optional(),
    phone: z
      .string()
      .trim()
      .min(10, "Please enter a valid phone number")
      .max(20, "Phone number is too long")
      .regex(/^[+\d\s()-]+$/, "Phone number contains invalid characters"),
    email: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || z.string().email().safeParse(val).success,
        "Please enter a valid email address",
      )
      .optional(),
    deliveryAddressType: z.enum(["same", "different"]),
    billingAddress: alternateAddressSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryAddressType === "different") {
      if (!data.billingAddress?.address?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Billing address is required",
          path: ["billingAddress", "address"],
        });
      }
      if (!data.billingAddress?.district?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Billing district is required",
          path: ["billingAddress", "district"],
        });
      }
    }
  });

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
