import axios from "axios";
import { api } from "@/axios/axios";
import {
  compressImageToWebP,
  type CloudinarySignatureResponse,
  type UploadedImageResult,
} from "@/api/products";
import type { UserData } from "@/context/UserProvider";

export type UserRole = "customer" | "member" | "admin";
export type CustomerType = "registered" | "guest";

export interface DashboardUser {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  phone?: string;
  role: UserRole | "guest";
  isGuest?: boolean;
  companyName?: string;
  district?: string;
  thana?: string;
  orders: number;
  totalSpend: number;
  createdAt: string;
  updatedAt?: string;
  lastOrderAt?: string;
}

export interface UsersPagination {
  page: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
  from: number;
  to: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetAllUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: CustomerType;
}

export interface GetAllUsersResponse {
  users: DashboardUser[];
  pagination: UsersPagination;
}

export interface DeleteUserResponse {
  message: string;
}

export const getAllUsers = async ({
  page = 1,
  limit = 10,
  search = "",
  type = "registered",
}: GetAllUsersParams = {}): Promise<GetAllUsersResponse> => {
  const params: Record<string, string | number> = { page, limit, type };
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.search = trimmedSearch;
  }

  const { data } = await api.get<GetAllUsersResponse>("/api/users/all-users", {
    params,
  });
  return data;
};

export const deleteUser = async (id: string): Promise<DeleteUserResponse> => {
  const { data } = await api.delete<DeleteUserResponse>(`/api/users/${id}`);
  return data;
};

export interface SavedAddress {
  _id: string;
  fullName: string;
  companyName?: string;
  country: string;
  address: string;
  district: string;
  thana?: string;
  phone: string;
  email: string;
}

export type SavedAddressInput = Omit<SavedAddress, "_id">;

export const getMyAddresses = async (): Promise<{
  addresses: SavedAddress[];
}> => {
  const { data } = await api.get<{ addresses: SavedAddress[] }>(
    "/api/users/me/addresses",
  );
  return data;
};

export const addMyAddress = async (
  payload: SavedAddressInput,
): Promise<{ addresses: SavedAddress[]; address: SavedAddress }> => {
  const { data } = await api.post<{
    addresses: SavedAddress[];
    address: SavedAddress;
  }>("/api/users/me/addresses", payload);
  return data;
};

export const updateMyAddress = async (
  addressId: string,
  payload: SavedAddressInput,
): Promise<{ addresses: SavedAddress[]; address: SavedAddress }> => {
  const { data } = await api.patch<{
    addresses: SavedAddress[];
    address: SavedAddress;
  }>(`/api/users/me/addresses/${addressId}`, payload);
  return data;
};

export const deleteMyAddress = async (
  addressId: string,
): Promise<{ addresses: SavedAddress[] }> => {
  const { data } = await api.delete<{ addresses: SavedAddress[] }>(
    `/api/users/me/addresses/${addressId}`,
  );
  return data;
};

export interface UpdateMyProfileInput {
  name?: string;
  phone?: string;
  avatar?: string;
  avatarPublicId?: string;
}

export const updateMyProfile = async (
  payload: UpdateMyProfileInput,
): Promise<{ message: string; user: UserData }> => {
  const { data } = await api.patch<{ message: string; user: UserData }>(
    "/api/users/me",
    payload,
  );
  return data;
};

export const uploadAvatarToCloudinary = async (
  file: File,
): Promise<UploadedImageResult> => {
  const fileToUpload = await compressImageToWebP(file, 600, 0.85);

  const { data: sig } = await api.post<CloudinarySignatureResponse>(
    "/api/upload/avatar-signature",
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
  }>(uploadUrl, formData);

  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
};

export const getMyRecentSearches = async (): Promise<string[]> => {
  const { data } = await api.get<{ recentSearches: string[] }>(
    "/api/users/me/recent-searches",
  );
  return data.recentSearches ?? [];
};

export const addMyRecentSearch = async (query: string): Promise<string[]> => {
  const { data } = await api.post<{ recentSearches: string[] }>(
    "/api/users/me/recent-searches",
    { query },
  );
  return data.recentSearches ?? [];
};

export const deleteMyRecentSearch = async (query: string): Promise<string[]> => {
  const { data } = await api.delete<{ recentSearches: string[] }>(
    "/api/users/me/recent-searches/item",
    { params: { query } },
  );
  return data.recentSearches ?? [];
};

export const clearMyRecentSearches = async (): Promise<string[]> => {
  const { data } = await api.delete<{ recentSearches: string[] }>(
    "/api/users/me/recent-searches",
  );
  return data.recentSearches ?? [];
};
