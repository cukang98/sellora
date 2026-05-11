import type { Order } from "@sellora/api-client";
import { GET, PATCH, POST, toQueryString } from "../request";

export type OrderFilters = {
  status?: string;
  pageIndex?: number;
  pageSize?: number;
};

export type CreateOrderPayload = {
  total: number;
  items: { productId: string; quantity: number; price: number }[];
};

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
