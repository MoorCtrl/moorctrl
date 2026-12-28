import type { Order } from "./orders";
import { api, queryString } from "./http";

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity_on_hand: number;
  reorder_point: number;
  unit_cost_cents: number;
  supplier_name: string;
  supplier_email: string;
  lead_time_days: number;
  notes: string;
  status: "in_stock" | "low_stock" | "out_of_stock" | string;
  last_reorder_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InventorySummary {
  total: number;
  in_stock: number;
  low_stock: number;
  out_of_stock: number;
  units_on_hand: number;
  inventory_value_cents: number;
}

export interface InventoryInput {
  sku?: string;
  name?: string;
  category?: string;
  quantity_on_hand?: number;
  reorder_point?: number;
  unit_cost_cents?: number;
  supplier_name?: string;
  supplier_email?: string;
  lead_time_days?: number;
  notes?: string;
}

export interface InventoryReorderDraft {
  to: string;
  subject: string;
  body: string;
  quantity: number;
}

export interface DeliveryPromiseItem extends Order {
  promise_state: string;
  promise_label: string;
  hours_to_promise: number | null;
}

export interface DeliveryPromiseSummary {
  total: number;
  on_track: number;
  at_risk: number;
  breached: number;
  fulfilled: number;
  cancelled: number;
  no_promise: number;
}

export const INVENTORY_STATUSES = ["in_stock", "low_stock", "out_of_stock"] as const;

export const PROMISE_STATES = ["on_track", "at_risk", "breached", "fulfilled", "cancelled", "none"] as const;

export const inventoryAPI = {
  // Inventory management
  listInventory: (params?: { q?: string; status?: string; limit?: number }) =>
    api.get<{ items: InventoryItem[]; summary: InventorySummary }>(`/admin/agent/inventory${queryString({
      q: params?.q, status: params?.status, limit: params?.limit,
    })}`),
  createInventoryItem: (data: InventoryInput) => api.post<{ item: InventoryItem }>("/admin/agent/inventory", data),
  updateInventoryItem: (id: string, data: InventoryInput) =>
    api.patch<{ item: InventoryItem }>(`/admin/agent/inventory/${id}`, data),
  deleteInventoryItem: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/inventory/${id}`),
  adjustInventory: (id: string, delta: number, reason = "") =>
    api.post<{ item: InventoryItem }>(`/admin/agent/inventory/${id}/adjust`, { delta, reason }),
  reorderInventory: (id: string, quantity = 0) =>
    api.post<{ item: InventoryItem; draft: InventoryReorderDraft }>(`/admin/agent/inventory/${id}/reorder`, { quantity }),
};

export const deliveryPromisesAPI = {
  // Delivery promises
  listDeliveryPromises: (params?: { q?: string; status?: string; promise_state?: string; limit?: number }) =>
    api.get<{ promises: DeliveryPromiseItem[]; summary: DeliveryPromiseSummary }>(`/admin/agent/delivery-promises${queryString({
      q: params?.q, status: params?.status, promise_state: params?.promise_state, limit: params?.limit,
    })}`),
  updateDeliveryPromise: (orderId: string, deliveryPromise: string, note = "") =>
    api.patch<{ order: Order; promise: DeliveryPromiseItem }>(`/admin/agent/delivery-promises/${orderId}`, {
      delivery_promise: deliveryPromise, note,
    }),
};
