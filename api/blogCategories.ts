import { api } from "@/axios/axios";

export interface BlogCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
  blogCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBlogCategoryPayload {
  name: string;
  slug?: string;
  description?: string;
  isActive?: boolean;
}

export type UpdateBlogCategoryPayload = Partial<CreateBlogCategoryPayload>;

export const getAllBlogCategories = async (params?: {
  activeOnly?: boolean;
}): Promise<BlogCategory[]> => {
  const { data } = await api.get<{ categories: BlogCategory[] }>(
    "/api/blog-categories",
    { params },
  );
  return data.categories;
};

export const createBlogCategory = async (
  payload: CreateBlogCategoryPayload,
): Promise<BlogCategory> => {
  const { data } = await api.post<{
    message: string;
    category: BlogCategory;
  }>("/api/blog-categories", payload);
  return data.category;
};

export const updateBlogCategory = async (
  id: string,
  payload: UpdateBlogCategoryPayload,
): Promise<BlogCategory> => {
  const { data } = await api.patch<{
    message: string;
    category: BlogCategory;
  }>(`/api/blog-categories/${id}`, payload);
  return data.category;
};

export const deleteBlogCategory = async (id: string): Promise<void> => {
  await api.delete(`/api/blog-categories/${id}`);
};

export const getPublicBlogCategories = async (): Promise<BlogCategory[]> => {
  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";

  try {
    const res = await fetch(
      `${baseUrl}/api/blog-categories?activeOnly=true`,
      { cache: "no-store" },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { categories: BlogCategory[] };
    return data.categories ?? [];
  } catch {
    return [];
  }
};
