import { api, queryString } from "./http";

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  items: string;
  total_cents: number;
  currency: string;
  status: string;
  carrier: string;
  tracking_number: string;
  delivery_promise: string | null;
  shipping_address: string;
  last_event: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface OrderEvent {
  id: string;
  order_id: string;
  kind: "created" | "status" | "tracking" | "note" | string;
  message: string;
  location: string;
  occurred_at: string;
  created_at: string;
}

export interface OrderSummary {
  total: number;
  open: number;
  in_transit: number;
  out_for_delivery: number;
  delayed: number;
  delivered: number;
  returns_open: number;
  returns_total: number;
}

export interface OrderInput {
  order_number?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  items: string;
  total_cents?: number;
  currency?: string;
  status?: string;
  carrier?: string;
  tracking_number?: string;
  delivery_promise?: string;
  shipping_address?: string;
  notes?: string;
}

export interface OrderUpdateInput {
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  items?: string;
  total_cents?: number;
  currency?: string;
  status?: string;
  carrier?: string;
  tracking_number?: string;
  delivery_promise?: string;
  shipping_address?: string;
  notes?: string;
  event_message?: string;
}

export interface OrderEventInput {
  kind?: "created" | "status" | "tracking" | "note";
  message: string;
  location?: string;
  status?: string;
  occurred_at?: string;
}

export interface ReturnRequest {
  id: string;
  rma_number: string;
  order_id?: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  items: string;
  reason: string;
  resolution: "refund" | "exchange" | "store_credit" | string;
  status: string;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface ReturnSummary {
  total: number;
  requested: number;
  approved: number;
  in_transit: number;
  received: number;
  completed: number;
  rejected: number;
}

export interface ReturnInput {
  order_id?: string;
  order_number?: string;
  customer_name?: string;
  customer_email?: string;
  items: string;
  reason?: string;
  resolution?: string;
  status?: string;
  note?: string;
  rma_number?: string;
}

export interface ReturnUpdateInput {
  order_number?: string;
  customer_name?: string;
  customer_email?: string;
  items?: string;
  reason?: string;
  resolution?: string;
  status?: string;
  note?: string;
}

export const ORDER_STATUSES = [
  "pending", "processing", "in_transit", "out_for_delivery", "delivered", "delayed", "returned", "cancelled",
] as const;

export const RETURN_STATUSES = [
  "requested", "approved", "in_transit", "received", "refunded", "exchanged", "rejected", "cancelled",
] as const;

export const RETURN_RESOLUTIONS = ["refund", "exchange", "store_credit"] as const;

export const ordersAPI = {
  // Order operations: orders, tracking timelines and returns / RMAs
  listOrders: (params?: { q?: string; status?: string; limit?: number }) =>
    api.get<{ orders: Order[]; summary: OrderSummary }>(`/admin/agent/orders${queryString({
      q: params?.q, status: params?.status, limit: params?.limit,
    })}`),
  getOrder: (id: string) => api.get<{ order: Order; events: OrderEvent[] }>(`/admin/agent/orders/${id}`),
  createOrder: (data: OrderInput) => api.post<{ order: Order }>("/admin/agent/orders", data),
  updateOrder: (id: string, data: OrderUpdateInput) => api.patch<{ order: Order }>(`/admin/agent/orders/${id}`, data),
  deleteOrder: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/orders/${id}`),
  createOrderEvent: (id: string, data: OrderEventInput) =>
    api.post<{ event: OrderEvent; order: Order }>(`/admin/agent/orders/${id}/events`, data),
  listReturns: (params?: { q?: string; status?: string; limit?: number }) =>
    api.get<{ returns: ReturnRequest[]; summary: ReturnSummary }>(`/admin/agent/returns${queryString({
      q: params?.q, status: params?.status, limit: params?.limit,
    })}`),
  createReturn: (data: ReturnInput) => api.post<{ return: ReturnRequest }>("/admin/agent/returns", data),
  updateReturn: (id: string, data: ReturnUpdateInput) =>
    api.patch<{ return: ReturnRequest }>(`/admin/agent/returns/${id}`, data),
  deleteReturn: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/returns/${id}`),
};
