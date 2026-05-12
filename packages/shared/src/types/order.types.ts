import type { PaginationParams } from "./api.types";

export type OrderItem = {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: string;
  product?: {
    name: string;
    images: string[];
    supplier?: { companyName: string };
  };
};

export type Order = {
  id: string;
  userId: string;
  status: string;
  total: string;
  createdAt: string;
  updatedAt: string;
  user?: { name: string | null; email: string };
  items?: OrderItem[];
};

export type OrderListParams = PaginationParams & {
  status?: string;
};

export type CreateOrderItemPayload = {
  productId: string;
  quantity: number;
  price: number;
};

export type CreateOrderPayload = {
  total: number;
  items: CreateOrderItemPayload[];
};
