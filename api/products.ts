import axios from "axios";
import { api } from "@/axios/axios";
import type { ProductFormOutput } from "@/schema/productSchema";

export interface CloudinarySignatureResponse {
  signature: string;
  timestamp: number;
  folder: string;
  cloudName: string;
  apiKey: string;
}

export interface UploadedImageResult {
  url: string;
  publicId: string;
}

export interface ProductResponse {
  message: string;
  product: ProductFormOutput & {
    _id: string;
    createdAt: string;
    updatedAt: string;
  };
}

export type ProductStatus = "draft" | "published" | "scheduled" | "archived";

export type DashboardProduct = ProductFormOutput & {
  _id: string;
  categorySlug?: string;
  createdAt: string;
  updatedAt: string;
};

export interface ProductsPagination {
  page: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
  from: number;
  to: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetAllProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProductStatus | "";
  visibility?: string;
  category?: string;
  categorySlug?: string;
  categories?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: string;
  attributes?: string;
  sort?: string;
}

export interface GetAllProductsResponse {
  products: DashboardProduct[];
  pagination: ProductsPagination;
  facets?: {
    maxPrice: number;
  };
}

export interface GetProductBySlugResponse {
  product: DashboardProduct;
  relatedProducts: DashboardProduct[];
}

/**
 * Compress and convert an image file to WebP in the browser before uploading.
 */
export const compressImageToWebP = async (
  file: File,
  maxDimension = 1800,
  quality = 0.85,
): Promise<File> => {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          const webpFile = new File([blob], `${baseName}.webp`, {
            type: "image/webp",
          });
          resolve(webpFile.size < file.size ? webpFile : file);
        },
        "image/webp",
        quality,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
};

export const uploadImageToCloudinary = async (
  file: File,
  options?: {
    folder?: string;
    compress?: boolean;
    onProgress?: (percent: number) => void;
  },
): Promise<UploadedImageResult> => {
  const folder = options?.folder ?? "framic/products";
  const shouldCompress = options?.compress ?? true;

  const fileToUpload = shouldCompress ? await compressImageToWebP(file) : file;

  const { data: sig } = await api.post<CloudinarySignatureResponse>(
    "/api/upload/cloudinary-signature",
    { folder },
  );

  const formData = new FormData();
  formData.append("file", fileToUpload);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);

  const uploadUrl = `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`;
  const { data } = await axios.post<{
    secure_url: string;
    public_id: string;
  }>(uploadUrl, formData, {
    onUploadProgress: (evt) => {
      if (evt.total && options?.onProgress) {
        options.onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });

  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
};

export const deleteCloudinaryImage = async (publicId: string) => {
  const { data } = await api.post("/api/upload/cloudinary-delete", {
    publicId,
  });
  return data;
};

export const checkSlugAvailability = async (
  slug: string,
  excludeId?: string,
): Promise<{ slug: string; available: boolean }> => {
  const { data } = await api.get<{ slug: string; available: boolean }>(
    "/api/products/check-slug",
    {
      params: { slug, ...(excludeId ? { excludeId } : {}) },
    },
  );
  return data;
};

export const createProduct = async (
  payload: ProductFormOutput,
): Promise<ProductResponse> => {
  const { data } = await api.post<ProductResponse>(
    "/api/products/create-product",
    payload,
  );
  return data;
};

export const getAllProducts = async (
  params: GetAllProductsParams = {},
): Promise<GetAllProductsResponse> => {
  const { data } = await api.get<GetAllProductsResponse>(
    "/api/products/get-all",
    {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        ...(params.search ? { search: params.search } : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.visibility ? { visibility: params.visibility } : {}),
        ...(params.category ? { category: params.category } : {}),
        ...(params.categorySlug ? { categorySlug: params.categorySlug } : {}),
        ...(params.categories ? { categories: params.categories } : {}),
        ...(params.minPrice !== undefined ? { minPrice: params.minPrice } : {}),
        ...(params.maxPrice !== undefined ? { maxPrice: params.maxPrice } : {}),
        ...(params.availability ? { availability: params.availability } : {}),
        ...(params.attributes ? { attributes: params.attributes } : {}),
        ...(params.sort ? { sort: params.sort } : {}),
      },
    },
  );
  return data;
};

export const getShopProducts = async (
  params: GetAllProductsParams = {},
): Promise<GetAllProductsResponse> => {
  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";

  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 12),
    status: params.status || "published",
    visibility: params.visibility || "public,featured",
  });

  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.categorySlug) query.set("categorySlug", params.categorySlug);
  if (params.categories) query.set("categories", params.categories);
  if (params.minPrice !== undefined)
    query.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined)
    query.set("maxPrice", String(params.maxPrice));
  if (params.availability) query.set("availability", params.availability);
  if (params.attributes) query.set("attributes", params.attributes);
  if (params.sort) query.set("sort", params.sort);

  try {
    const res = await fetch(
      `${baseUrl}/api/products/get-all?${query.toString()}`,
      { cache: "no-store" },
    );
    if (!res.ok) {
      return {
        products: [],
        pagination: {
          page: 1,
          limit: params.limit ?? 12,
          totalProducts: 0,
          totalPages: 1,
          from: 0,
          to: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
        facets: { maxPrice: 0 },
      };
    }
    return (await res.json()) as GetAllProductsResponse;
  } catch {
    return {
      products: [],
      pagination: {
        page: 1,
        limit: params.limit ?? 12,
        totalProducts: 0,
        totalPages: 1,
        from: 0,
        to: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
      facets: { maxPrice: 0 },
    };
  }
};

export const getNewArrivalProducts = async (
  limit = 5,
): Promise<DashboardProduct[]> => {
  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";

  const params = new URLSearchParams({
    page: "1",
    limit: String(limit),
    status: "published",
    visibility: "public,featured",
  });

  try {
    const res = await fetch(
      `${baseUrl}/api/products/get-all?${params.toString()}`,
      { cache: "no-store" },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as GetAllProductsResponse;
    return data.products ?? [];
  } catch {
    return [];
  }
};

export const getProductBySlug = async (
  slug: string,
): Promise<GetProductBySlugResponse | null> => {
  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";

  try {
    const res = await fetch(
      `${baseUrl}/api/products/by-slug/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    return (await res.json()) as GetProductBySlugResponse;
  } catch {
    return null;
  }
};

export const getProductById = async (
  id: string,
): Promise<{ product: DashboardProduct }> => {
  const { data } = await api.get<{ product: DashboardProduct }>(
    `/api/products/get-product/${id}`,
  );
  return data;
};

export const updateProduct = async (
  id: string,
  payload: Partial<ProductFormOutput>,
): Promise<ProductResponse> => {
  const { data } = await api.patch<ProductResponse>(
    `/api/products/edit-product/${id}`,
    payload,
  );
  return data;
};

export const deleteProduct = async (
  id: string,
): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(
    `/api/products/delete-product/${id}`,
  );
  return data;
};
