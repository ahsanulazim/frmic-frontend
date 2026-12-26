import axios from "axios";
import { api } from "@/axios/axios";
import {
  compressImageToWebP,
  type CloudinarySignatureResponse,
  type UploadedImageResult,
} from "./products";

export type ReviewStatus = "pending" | "approved" | "rejected";
export type ReviewSortOption = "newest" | "highest" | "lowest";

export interface ReviewImage {
  url: string;
  publicId?: string;
}

export interface ReviewAuthor {
  _id: string;
  name: string;
  avatar?: string;
  email?: string;
}

export interface ProductReview {
  _id: string;
  productId: string;
  userId: ReviewAuthor;
  orderId?: string;
  rating: number;
  title: string;
  comment: string;
  images: ReviewImage[];
  isVerifiedPurchase: boolean;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface ReviewPagination {
  page: number;
  limit: number;
  totalReviews: number;
  totalPages: number;
  from: number;
  to: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ReviewViewerState {
  isAuthenticated: boolean;
  hasDeliveredOrder: boolean;
  canReview: boolean;
  myReview: ProductReview | null;
}

export interface GetProductReviewsResponse {
  reviews: ProductReview[];
  summary: ReviewSummary;
  pagination: ReviewPagination;
  viewer: ReviewViewerState;
}

export interface CreateReviewPayload {
  productId: string;
  rating: number;
  title: string;
  comment: string;
  images?: ReviewImage[];
}

export interface AdminReviewItem extends Omit<ProductReview, "productId"> {
  productId: {
    _id: string;
    title: string;
    slug: string;
    category?: string;
    categorySlug?: string;
    images?: { url: string; isPrimary?: boolean }[];
  } | null;
}

export interface GetAdminReviewsResponse {
  reviews: AdminReviewItem[];
  counts: {
    all: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  pagination: {
    page: number;
    limit: number;
    totalReviews: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export const getProductReviews = async (
  productId: string,
  params?: { page?: number; limit?: number; sort?: ReviewSortOption },
): Promise<GetProductReviewsResponse> => {
  const { data } = await api.get<GetProductReviewsResponse>(
    `/api/reviews/product/${productId}`,
    { params },
  );
  return data;
};

export const createProductReview = async (
  payload: CreateReviewPayload,
): Promise<{ message: string; review: ProductReview }> => {
  const { data } = await api.post<{ message: string; review: ProductReview }>(
    "/api/reviews",
    payload,
  );
  return data;
};

export const uploadReviewImage = async (
  file: File,
): Promise<UploadedImageResult> => {
  const processedFile = await compressImageToWebP(file, 1400, 0.85);
  const { data: sig } = await api.post<CloudinarySignatureResponse>(
    "/api/upload/review-signature",
  );

  const formData = new FormData();
  formData.append("file", processedFile);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);

  const uploadRes = await axios.post<{
    secure_url: string;
    public_id: string;
  }>(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, formData);

  return {
    url: uploadRes.data.secure_url,
    publicId: uploadRes.data.public_id,
  };
};

export const getAdminReviews = async (params?: {
  status?: "all" | ReviewStatus;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<GetAdminReviewsResponse> => {
  const { data } = await api.get<GetAdminReviewsResponse>(
    "/api/reviews/admin",
    { params },
  );
  return data;
};

export const updateAdminReviewStatus = async (
  reviewId: string,
  status: ReviewStatus,
): Promise<{ message: string; review: ProductReview }> => {
  const { data } = await api.patch<{ message: string; review: ProductReview }>(
    `/api/reviews/admin/${reviewId}/status`,
    { status },
  );
  return data;
};

export const deleteAdminReview = async (
  reviewId: string,
): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(
    `/api/reviews/admin/${reviewId}`,
  );
  return data;
};
