import type { CreateOrderPayload, Order, OrderListParams } from "@sellora/api-client";
import { GET, PATCH, POST, toQueryString } from "../request";

export type OrderFilters = OrderListParams;

export const ordersService = {
  list(filters?: OrderFilters) {
    return GET<Order[]>(`/orders${toQueryString(filters)}`);
  },
  get(id: string) {
    return GET<Order>(`/orders/${id}`);
  },
  create(data: CreateOrderPayload) {
    return POST<Order>("/orders", data);
  },
  updateStatus(id: string, status: string) {
    return PATCH<Order>(`/orders/${id}`, { status });
  },
};
