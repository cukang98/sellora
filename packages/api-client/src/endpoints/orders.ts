// packages/api-client/src/endpoints/orders.ts
import type { Verbs } from "../client";
import type { Order } from "../types";

export type OrdersApi = {
  list(filters?: { status?: string }): Promise<Order[]>;
  get(id: string): Promise<Order>;
  create(data: {
    total: number;
    items: { productId: string; quantity: number; price: number }[];
  }): Promise<Order>;
  updateStatus(id: string, status: string): Promise<Order>;
};

export function createOrdersApi(verbs: Verbs): OrdersApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      const qs = params.toString();
      return verbs.get<Order[]>(`/orders${qs ? `?${qs}` : ""}`);
    },
    get: (id) => verbs.get<Order>(`/orders/${id}`),
    create: (data) => verbs.post<Order>("/orders", data),
    updateStatus: (id, status) =>
      verbs.patch<Order>(`/orders/${id}`, { status }),
  };
}
