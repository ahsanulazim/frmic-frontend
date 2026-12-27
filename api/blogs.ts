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

const getServerBaseUrl = () =>
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://localhost:5000";

export interface PublicBlogsResponse {
  blogs: DashboardBlog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const getPublicBlogs = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}): Promise<PublicBlogsResponse> => {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.category) query.set("category", params.category);

  try {
    const qs = query.toString();
    const res = await fetch(
      `${getServerBaseUrl()}/api/blogs${qs ? `?${qs}` : ""}`,
      { cache: "no-store" },
    );
    if (!res.ok) {
      return {
        blogs: [],
        pagination: { page: 1, limit: 6, total: 0, totalPages: 1 },
      };
    }
    return (await res.json()) as PublicBlogsResponse;
  } catch {
    return {
      blogs: [],
      pagination: { page: 1, limit: 6, total: 0, totalPages: 1 },
    };
  }
};

export const getPublicBlogBySlug = async (
  slug: string,
): Promise<{ blog: DashboardBlog; relatedBlogs: DashboardBlog[] } | null> => {
  try {
    const res = await fetch(
      `${getServerBaseUrl()}/api/blogs/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    return (await res.json()) as {
      blog: DashboardBlog;
      relatedBlogs: DashboardBlog[];
    };
  } catch {
    return null;
  }
};
