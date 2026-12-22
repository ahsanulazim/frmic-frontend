import { api } from "@/axios/axios";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

export interface OrderAddress {
  country: string;
  address: string;
  district: string;
  thana?: string;
}

export interface OrderItem {
  productId: string;
  variantId?: string;
  title: string;
  sku?: string;
  image?: string;
  variantOptions?: Record<string, string>;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderCourierTrackingStep {
  status: string;
  message: string;
  updatedAt: string;
}

export interface OrderCourierInfo {
  provider: "steadfast";
  consignmentId?: number;
  trackingCode?: string;
  invoice?: string;
  status?: string;
  returnStatus?: string;
  deliveryCharge?: number;
  codAmount?: number;
  trackingMessage?: string;
  bookedAt?: string;
  lastSyncedAt?: string;
  trackingHistory?: OrderCourierTrackingStep[];
}

export interface DashboardOrder {
  _id: string;
  orderNumber: string;
  userId?: string;
  customer: {
    fullName: string;
    companyName?: string;
    email?: string;
    phone: string;
  };
  shippingAddress: OrderAddress;
  billingAddress: OrderAddress;
  deliveryAddressType: "same" | "different";
  items: OrderItem[];
  paymentMethod: "cash_on_delivery";
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  totalItems: number;
  subtotal: number;
  shippingFee: number;
  taxes: number;
  couponDiscount: number;
  total: number;
  courier?: OrderCourierInfo;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersPagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  from: number;
  to: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetAllOrdersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: OrderStatus | "";
  paymentStatus?: PaymentStatus | "";
}

export interface GetAllOrdersResponse {
  orders: DashboardOrder[];
  pagination: OrdersPagination;
}

export interface OrderResponse {
  message?: string;
  order: DashboardOrder;
}

export const getAllOrders = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  paymentStatus = "",
}: GetAllOrdersParams = {}): Promise<GetAllOrdersResponse> => {
  const params: Record<string, string | number> = { page, limit };
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.search = trimmedSearch;
  }
  if (status) {
    params.status = status;
  }
  if (paymentStatus) {
    params.paymentStatus = paymentStatus;
  }

  const { data } = await api.get<GetAllOrdersResponse>("/api/orders/all", {
    params,
  });
  return data;
};

export const getOrderById = async (id: string): Promise<OrderResponse> => {
  const { data } = await api.get<OrderResponse>(`/api/orders/${id}`);
  return data;
};

export const updateOrderStatus = async (
  id: string,
  payload: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus },
): Promise<OrderResponse> => {
  const { data } = await api.patch<OrderResponse>(
    `/api/orders/${id}/status`,
    payload,
  );
  return data;
};

export const deleteOrder = async (
  id: string,
): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(`/api/orders/${id}`);
  return data;
};

export const bulkUpdateOrders = async (payload: {
  ids: string[];
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
}): Promise<{ message: string; modifiedCount: number }> => {
  const { data } = await api.patch<{ message: string; modifiedCount: number }>(
    "/api/orders/bulk/status",
    payload,
  );
  return data;
};

export const bulkDeleteOrders = async (
  ids: string[],
): Promise<{ message: string; deletedCount: number }> => {
  const { data } = await api.post<{ message: string; deletedCount: number }>(
    "/api/orders/bulk/delete",
    { ids },
  );
  return data;
};

export interface AdminOrderItemInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface AdminOrderPayload {
  userId?: string;
  customer: {
    fullName: string;
    companyName?: string;
    email?: string;
    phone: string;
  };
  shippingAddress: OrderAddress;
  billingAddress?: OrderAddress;
  deliveryAddressType: "same" | "different";
  items: AdminOrderItemInput[];
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingFee: number;
  couponDiscount: number;
}

export const adminCreateOrder = async (
  payload: AdminOrderPayload,
): Promise<OrderResponse> => {
  const { data } = await api.post<OrderResponse>("/api/orders/admin", payload);
  return data;
};

export const adminUpdateOrder = async (
  id: string,
  payload: AdminOrderPayload,
): Promise<OrderResponse> => {
  const { data } = await api.patch<OrderResponse>(`/api/orders/${id}`, payload);
  return data;
};

export const getMyOrders = async (): Promise<{ orders: DashboardOrder[] }> => {
  const { data } = await api.get<{ orders: DashboardOrder[] }>(
    "/api/orders/my-orders",
  );
  return data;
};
