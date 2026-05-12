// packages/api-client/src/endpoints/orders.ts
import type { CreateOrderPayload, Order, OrderListParams } from "@sellora/shared";

import type { HttpClient } from "../client";
import { buildQueryString } from "../utils/api-helper";

export type OrdersApi = {
  list(params?: OrderListParams): Promise<Order[]>;
  get(id: string): Promise<Order>;
  create(data: CreateOrderPayload): Promise<Order>;
  updateStatus(id: string, status: string): Promise<Order>;
};

export function createOrdersApi(http: HttpClient): OrdersApi {
  return {
    list: (params) => {
      const query = buildQueryString(params);

      return http.get<Order[]>(`/orders${query}`);
    },
    get: (id) => http.get<Order>(`/orders/${id}`),
    create: (data) => http.post<Order>("/orders", data),
    updateStatus: (id, status) => http.patch<Order>(`/orders/${id}`, { status }),
  };
}
