import { z } from "zod";

export const blogCategoryFormSchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters"),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional(),
  isActive: z.boolean().default(true),
});

export type BlogCategoryFormValues = z.infer<typeof blogCategoryFormSchema>;

export const blogFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().max(500, "Excerpt max 500 characters").optional(),
  content: z.string().trim().min(1, "Blog content is required"),
  category: z.string().optional(),
  tagsText: z.string().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  isFeatured: z.boolean().default(false),
  authorName: z.string().trim().optional(),
  metaTitle: z.string().trim().max(80, "Meta title max 80 characters").optional(),
  metaDescription: z
    .string()
    .trim()
    .max(200, "Meta description max 200 characters")
    .optional(),
});

export type BlogFormValues = z.infer<typeof blogFormSchema>;
