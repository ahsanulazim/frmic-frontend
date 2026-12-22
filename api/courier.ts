import { api } from "@/axios/axios";
import type { DashboardOrder, OrderCourierInfo } from "./orders";

export interface BookSingleOrderPayload {
  codAmount?: number;
  note?: string;
  deliveryType?: 0 | 1;
  alternativePhone?: string;
}

export interface BookBulkOrdersPayload {
  orderIds: string[];
  note?: string;
  deliveryType?: 0 | 1;
}

export interface BookBulkOrdersResponse {
  message: string;
  succeeded: string[];
  failed: Array<{ orderNumber: string; error: unknown }>;
  rawResults: unknown;
}

export interface SyncOrderCourierResponse {
  message: string;
  courier: OrderCourierInfo;
  orderStatus: string;
  paymentStatus: string;
  trackings: unknown;
}

export interface CourierBalanceResponse {
  status: number;
  current_balance: number;
}

export interface FraudCheckResponse {
  total_parcels?: number;
  total_delivered?: number;
  total_cancelled?: number;
  [key: string]: unknown;
}

export interface PickupRequestPayload {
  address?: string;
  note?: string;
}

export interface ReturnRequestPayload {
  consignment_id?: number;
  invoice?: string;
  tracking_code?: string;
  reason?: string;
}

export interface WebhookLogItem {
  _id: string;
  idempotencyKey: string;
  notificationType: string;
  consignmentId?: number;
  invoice?: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

export const pingCourier = async () => {
  const { data } = await api.get<{ ok: boolean; data: unknown }>(
    "/api/courier/ping",
  );
  return data;
};

export const bookOrderWithSteadfast = async (
  orderId: string,
  payload: BookSingleOrderPayload = {},
) => {
  const { data } = await api.post<{
    message: string;
    order: DashboardOrder;
    consignment: unknown;
  }>(`/api/courier/orders/${orderId}/book`, payload);
  return data;
};

export const bulkBookOrdersWithSteadfast = async (
  payload: BookBulkOrdersPayload,
) => {
  const { data } = await api.post<BookBulkOrdersResponse>(
    "/api/courier/orders/bulk-book",
    payload,
  );
  return data;
};

export const syncOrderCourierStatus = async (orderId: string) => {
  const { data } = await api.get<SyncOrderCourierResponse>(
    `/api/courier/orders/${orderId}/sync`,
  );
  return data;
};

export const checkCustomerFraud = async (phone: string) => {
  const { data } = await api.get<FraudCheckResponse>(
    `/api/courier/fraud-check/${encodeURIComponent(phone)}`,
  );
  return data;
};

export const getCourierBalance = async () => {
  const { data } = await api.get<CourierBalanceResponse>(
    "/api/courier/balance",
  );
  return data;
};

export const getCourierParcelStatuses = async () => {
  const { data } = await api.get<Record<string, unknown>>(
    "/api/courier/parcel-statuses",
  );
  return data;
};

export const getCourierParcelsByStatus = async (
  status: string,
  page = 1,
) => {
  const { data } = await api.get<unknown>(
    `/api/courier/parcel-statuses/${encodeURIComponent(status)}`,
    { params: { page } },
  );
  return data;
};

export const getCourierStats = async (params?: {
  start_date?: string;
  end_date?: string;
}) => {
  const { data } = await api.get<Record<string, unknown>>(
    "/api/courier/stats",
    { params },
  );
  return data;
};

export const createCourierPickupRequest = async (
  payload: PickupRequestPayload,
) => {
  const { data } = await api.post<unknown>(
    "/api/courier/pickup-request",
    payload,
  );
  return data;
};

export const createCourierReturnRequest = async (
  payload: ReturnRequestPayload,
) => {
  const { data } = await api.post<unknown>(
    "/api/courier/return-request",
    payload,
  );
  return data;
};

export const getCourierReturnRequests = async (page = 1) => {
  const { data } = await api.get<unknown>("/api/courier/return-requests", {
    params: { page },
  });
  return data;
};

export const getCourierPayments = async (page = 1) => {
  const { data } = await api.get<unknown>("/api/courier/payments", {
    params: { page },
  });
  return data;
};

export const getCourierPaymentById = async (paymentId: string | number) => {
  const { data } = await api.get<unknown>(
    `/api/courier/payments/${encodeURIComponent(String(paymentId))}`,
  );
  return data;
};

export const getCourierWebhookLogs = async (limit = 30) => {
  const { data } = await api.get<{ logs: WebhookLogItem[] }>(
    "/api/courier/webhook-logs",
    { params: { limit } },
  );
  return data;
};
