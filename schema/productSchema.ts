import z from "zod";

export const productImageSchema = z.object({
  url: z.string().min(1, "Image URL is required"),
  publicId: z.string().optional(),
  alt: z.string().optional().default(""),
  isPrimary: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const variantOptionTermSchema = z.object({
  label: z.string().trim().min(1),
  colorHex: z.string().optional().default(""),
  imageUrl: z.string().optional().default(""),
});

export const variantOptionSchema = z.object({
  attributeId: z.string().optional(),
  name: z.string().trim().min(1, "Option name is required"),
  type: z.enum(["text", "color", "image"]).default("text"),
  usedForVariations: z.boolean().default(true),
  values: z.array(z.string().trim().min(1)).min(1, "Select at least one term"),
  terms: z.array(variantOptionTermSchema).optional().default([]),
});

export const productVariantSchema = z.object({
  sku: z.string().trim().min(1, "Variant SKU is required"),
  options: z.record(z.string(), z.string()),
  regularPrice: z.number().min(0, "Price must be 0 or more"),
  salePrice: z.number().min(0, "Sale price must be 0 or more").optional(),
  costPrice: z.number().min(0, "Cost price must be 0 or more").optional(),
  stock: z.number().int().min(0, "Stock must be 0 or more").optional(),
  image: z.string().optional(),
  weightGrams: z.number().min(0).optional(),
  dimensions: z
    .object({
      length: z.number().min(0).optional(),
      width: z.number().min(0).optional(),
      height: z.number().min(0).optional(),
    })
    .optional()
    .default({}),
  description: z.string().optional().default(""),
  isActive: z.boolean().default(true),
});

export const specificationSchema = z.object({
  key: z.string().trim().min(1, "Attribute name is required"),
  value: z.string().trim().min(1, "Attribute value is required"),
});

export const productFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Product title must be at least 3 characters")
      .max(160, "Product title cannot exceed 160 characters"),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug can only contain lowercase letters, numbers, and hyphens",
      ),
    subtitle: z
      .string()
      .max(220, "Subtitle cannot exceed 220 characters")
      .optional()
      .default(""),
    description: z.string().optional().default(""),
    productType: z.string().trim().min(1).default("Framed Poster"),
    brand: z.string().trim().optional().default("Framic"),

    status: z
      .enum(["draft", "published", "scheduled", "archived"])
      .default("draft"),
    visibility: z.enum(["public", "hidden", "featured"]).default("public"),
    isFeatured: z.boolean().default(false),
    publishedAt: z.string().optional().default(""),

    images: z.array(productImageSchema).default([]),
    videoUrl: z
      .string()
      .trim()
      .refine(
        (val) => !val || /^https?:\/\/.+/.test(val),
        "Enter a valid video URL starting with http:// or https://",
      )
      .optional()
      .default(""),

    // Pricing in BDT
    regularPrice: z.number().min(0, "Regular price must be 0 or more"),
    salePrice: z.number().min(0, "Sale price must be 0 or more").optional(),
    costPrice: z.number().min(0, "Cost price must be 0 or more").optional(),
    saleStartDate: z.string().optional().default(""),
    saleEndDate: z.string().optional().default(""),

    // Variants
    hasVariants: z.boolean().default(false),
    variantOptions: z.array(variantOptionSchema).default([]),
    variants: z.array(productVariantSchema).default([]),

    // Specifications
    specifications: z.array(specificationSchema).default([]),

    // Inventory & Shipping
    sku: z.string().trim().optional().default(""),
    barcode: z.string().trim().optional().default(""),
    trackQuantity: z.boolean().default(true),
    stock: z.number().int().min(0, "Stock cannot be negative").default(0),
    lowStockThreshold: z.number().int().min(0).default(5),
    allowBackorder: z.boolean().default(false),
    weightGrams: z.number().min(0).optional(),
    dimensions: z
      .object({
        length: z.number().min(0).optional(),
        width: z.number().min(0).optional(),
        height: z.number().min(0).optional(),
      })
      .optional()
      .default({}),
    freeShipping: z.boolean().default(false),
    isFragile: z.boolean().default(true),

    // Organization
    category: z.string().trim().min(1, "Please select a category"),
    categoryId: z.string().optional().default(""),
    subcategory: z.string().trim().optional().default(""),
    subcategoryId: z.string().optional().default(""),
    collections: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),

    // SEO
    seo: z
      .object({
        metaTitle: z
          .string()
          .max(70, "Meta title should be 70 characters or less")
          .optional()
          .default(""),
        metaDescription: z
          .string()
          .max(165, "Meta description should be 165 characters or less")
          .optional()
          .default(""),
        ogImage: z.string().optional().default(""),
      })
      .default({ metaTitle: "", metaDescription: "", ogImage: "" }),
  })
  .superRefine((data, ctx) => {
    if (
      data.salePrice !== undefined &&
      data.salePrice > data.regularPrice
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salePrice"],
        message: "Sale price cannot be higher than regular price",
      });
    }

    if (data.saleStartDate && data.saleEndDate) {
      if (new Date(data.saleEndDate) <= new Date(data.saleStartDate)) {
        ctx.addIssue({
          code: "custom",
          path: ["saleEndDate"],
          message: "Sale end date must be after start date",
        });
      }
    }

    if (data.status === "scheduled" && !data.publishedAt) {
      ctx.addIssue({
        code: "custom",
        path: ["publishedAt"],
        message: "Schedule date & time is required when status is Scheduled",
      });
    }

    if (data.status === "published" && data.images.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["images"],
        message: "Upload at least 1 product image before publishing",
      });
    }

    if (data.hasVariants) {
      const activeVariants = data.variants.filter((v) => v.isActive);
      if (activeVariants.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["variants"],
          message: "Add and activate at least 1 variant",
        });
      }

      data.variants.forEach((variant, idx) => {
        if (
          variant.salePrice !== undefined &&
          variant.salePrice > variant.regularPrice
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["variants", idx, "salePrice"],
            message: "Variant sale price cannot exceed regular price",
          });
        }
      });
    }
  });

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ProductFormOutput = z.output<typeof productFormSchema>;
