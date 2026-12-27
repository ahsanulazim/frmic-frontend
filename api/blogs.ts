import { api } from "@/axios/axios";

export interface BlogCoverImage {
  url: string;
  publicId: string;
}

export interface BlogCategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface BlogSeo {
  metaTitle?: string;
  metaDescription?: string;
}

export interface DashboardBlog {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage?: BlogCoverImage;
  category?: BlogCategoryRef | null;
  tags: string[];
  status: "draft" | "published";
  isFeatured: boolean;
  author?: {
    userId?: string;
    name: string;
  };
  readingTime: number;
  seo?: BlogSeo;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBlogsResponse {
  blogs: DashboardBlog[];
  counts: {
    all: number;
    published: number;
    draft: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UpsertBlogPayload {
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  coverImage?: BlogCoverImage;
  category?: string | null;
  tags?: string[];
  status?: "draft" | "published";
  isFeatured?: boolean;
  authorName?: string;
  seo?: BlogSeo;
}

export const getAdminBlogs = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: "all" | "draft" | "published";
  category?: string;
}): Promise<AdminBlogsResponse> => {
  const { data } = await api.get<AdminBlogsResponse>("/api/blogs/admin", {
    params,
  });
  return data;
};

export const getAdminBlogById = async (id: string): Promise<DashboardBlog> => {
  const { data } = await api.get<{ blog: DashboardBlog }>(
    `/api/blogs/admin/${id}`,
  );
  return data.blog;
};

export const createBlog = async (
  payload: UpsertBlogPayload,
): Promise<DashboardBlog> => {
  const { data } = await api.post<{ message: string; blog: DashboardBlog }>(
    "/api/blogs",
    payload,
  );
  return data.blog;
};

export const updateBlog = async (
  id: string,
  payload: Partial<UpsertBlogPayload>,
): Promise<DashboardBlog> => {
  const { data } = await api.patch<{ message: string; blog: DashboardBlog }>(
    `/api/blogs/${id}`,
    payload,
  );
  return data.blog;
};

export const deleteBlog = async (id: string): Promise<void> => {
  await api.delete(`/api/blogs/${id}`);
};
