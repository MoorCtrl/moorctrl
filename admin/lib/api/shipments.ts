import { api, queryString } from "./http";

export interface Shipment {
  id: string;
  order_id?: string;
  order_number: string;
  carrier: string;
  service: string;
  tracking_number: string;
  status: string;
  origin: string;
  destination: string;
  weight_grams: number;
  cost_cents: number;
  currency: string;
  promised_at: string | null;
  last_event: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ShipmentEvent {
  id: string;
  shipment_id: string;
  kind: "created" | "status" | "tracking" | "exception" | "note" | string;
  message: string;
  location: string;
  occurred_at: string;
  created_at: string;
}

export interface ShipmentSummary {
  total: number;
  booked: number;
  in_transit: number;
  out_for_delivery: number;
  delivered: number;
  delayed: number;
  exception: number;
  cancelled: number;
  cost_cents: number;
}

export interface ShipmentInput {
  order_id?: string;
  order_number?: string;
  carrier?: string;
  service?: string;
  tracking_number?: string;
  status?: string;
  origin?: string;
  destination?: string;
  weight_grams?: number;
  cost_cents?: number;
  currency?: string;
  promised_at?: string;
  notes?: string;
}

export interface ShipmentUpdateInput {
  order_number?: string;
  carrier?: string;
  service?: string;
  tracking_number?: string;
  status?: string;
  origin?: string;
  destination?: string;
  weight_grams?: number;
  cost_cents?: number;
  currency?: string;
  promised_at?: string;
  notes?: string;
  event_message?: string;
}

export interface ShipmentEventInput {
  kind?: string;
  message: string;
  location?: string;
  status?: string;
  occurred_at?: string;
}

export interface PickPackTask {
  id: string;
  task_number: string;
  order_id?: string;
  order_number: string;
  customer_name: string;
  items: string;
  status: string;
  package_type: string;
  package_weight_grams: number;
  packaging_notes: string;
  assignee: string;
  picked_at: string | null;
  packed_at: string | null;
  shipped_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PickPackSummary {
  total: number;
  pending: number;
  picking: number;
  packed: number;
  shipped: number;
  cancelled: number;
}

export interface PickPackTaskInput {
  task_number?: string;
  order_id?: string;
  order_number?: string;
  customer_name?: string;
  items?: string;
  status?: string;
  package_type?: string;
  package_weight_grams?: number;
  packaging_notes?: string;
  assignee?: string;
}

export interface PickPackTaskUpdateInput {
  order_number?: string;
  customer_name?: string;
  items?: string;
  status?: string;
  package_type?: string;
  package_weight_grams?: number;
  packaging_notes?: string;
  assignee?: string;
}

export interface PackagingSuggestion {
  package_type: string;
  label: string;
  reason: string;
}

export const SHIPMENT_STATUSES = [
  "booked", "in_transit", "out_for_delivery", "delivered", "delayed", "exception", "cancelled",
] as const;

export const PACKAGE_TYPES = ["mailer", "box", "poly_mailer", "pallet", "custom"] as const;

export const PICK_PACK_STATUSES = ["pending", "picking", "packed", "shipped", "cancelled"] as const;

export const shipmentsAPI = {
  // Shipments (TMS + tracking)
  listShipments: (params?: { q?: string; status?: string; limit?: number }) =>
    api.get<{ shipments: Shipment[]; summary: ShipmentSummary }>(`/admin/agent/shipments${queryString({
      q: params?.q, status: params?.status, limit: params?.limit,
    })}`),
  getShipment: (id: string) => api.get<{ shipment: Shipment; events: ShipmentEvent[] }>(`/admin/agent/shipments/${id}`),
  createShipment: (data: ShipmentInput) => api.post<{ shipment: Shipment }>("/admin/agent/shipments", data),
  updateShipment: (id: string, data: ShipmentUpdateInput) =>
    api.patch<{ shipment: Shipment }>(`/admin/agent/shipments/${id}`, data),
  deleteShipment: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/shipments/${id}`),
  addShipmentEvent: (id: string, data: ShipmentEventInput) =>
    api.post<{ event: ShipmentEvent; shipment: Shipment }>(`/admin/agent/shipments/${id}/events`, data),
};

export const pickPackAPI = {
  // Pick & pack + packaging recommendations
  listPickPackTasks: (params?: { q?: string; status?: string; limit?: number }) =>
    api.get<{ tasks: PickPackTask[]; summary: PickPackSummary }>(`/admin/agent/pick-pack${queryString({
      q: params?.q, status: params?.status, limit: params?.limit,
    })}`),
  createPickPackTask: (data: PickPackTaskInput) => api.post<{ task: PickPackTask }>("/admin/agent/pick-pack", data),
  updatePickPackTask: (id: string, data: PickPackTaskUpdateInput) =>
    api.patch<{ task: PickPackTask }>(`/admin/agent/pick-pack/${id}`, data),
  deletePickPackTask: (id: string) => api.delete<{ ok: boolean }>(`/admin/agent/pick-pack/${id}`),
  recommendPackaging: (items: number, weightGrams: number) =>
    api.get<{ suggestions: PackagingSuggestion[] }>(`/admin/agent/packaging/recommend${queryString({
      items, weight_grams: weightGrams,
    })}`),
};
