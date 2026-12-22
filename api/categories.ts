import { api } from "@/axios/axios";

export interface CategoryImage {
  url: string;
  publicId: string;
}

export interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
  parent: string | null;
  description?: string;
  image?: CategoryImage;
  isActive: boolean;
  sortOrder: number;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryPayload {
  name: string;
  slug?: string;
  parent?: string | null;
  description?: string;
  image?: CategoryImage;
  isActive?: boolean;
  sortOrder?: number;
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export const getAllCategories = async (params?: {
  activeOnly?: boolean;
  includeCounts?: boolean;
}): Promise<ProductCategory[]> => {
  const { data } = await api.get<{ categories: ProductCategory[] }>(
    "/api/categories",
    { params },
  );
  return data.categories;
};

export const createCategory = async (
  payload: CreateCategoryPayload,
): Promise<ProductCategory> => {
  const { data } = await api.post<{
    message: string;
    category: ProductCategory;
  }>("/api/categories", payload);
  return data.category;
};

export const updateCategory = async (
  id: string,
  payload: UpdateCategoryPayload,
): Promise<ProductCategory> => {
  const { data } = await api.patch<{
    message: string;
    category: ProductCategory;
  }>(`/api/categories/${id}`, payload);
  return data.category;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/api/categories/${id}`);
};

export const getPublicCategories = async (params?: {
  activeOnly?: boolean;
  includeCounts?: boolean;
}): Promise<ProductCategory[]> => {
  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";

  const query = new URLSearchParams();
  if (params?.activeOnly !== undefined) {
    query.set("activeOnly", String(params.activeOnly));
  }
  if (params?.includeCounts !== undefined) {
    query.set("includeCounts", String(params.includeCounts));
  }

  try {
    const qs = query.toString();
    const res = await fetch(
      `${baseUrl}/api/categories${qs ? `?${qs}` : ""}`,
      { cache: "no-store" },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { categories: ProductCategory[] };
    return data.categories ?? [];
  } catch {
    return [];
  }
};
