import { api } from "@/axios/axios";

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
