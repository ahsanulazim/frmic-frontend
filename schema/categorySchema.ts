import z from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  slug: z.string(),
  parent: z.string(),
  description: z.string(),
  imageUrl: z.string(),
  imagePublicId: z.string(),
  sortOrder: z.number().int().min(0, "Sort order must be 0 or greater"),
  isActive: z.boolean(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;
