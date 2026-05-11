import type { Product } from "@sellora/api-client";
import { GET, PATCH, POST, toQueryString } from "../request";

export type ProductFilters = {
  status?: string;
  categoryId?: string;
  supplierId?: string;
  pageIndex?: number;
  pageSize?: number;
};

export type CreateProductPayload = {
  supplierId: string;
  name: string;
  description?: string;
  price: number;
  categoryId?: string;
  images?: string[];
};

export type UpdateProductPayload = Partial<{
  name: string;
  description: string;
  price: number;
  categoryId: string;
  status: string;
  images: string[];
}>;

export const productsService = {
  list(filters?: ProductFilters) {
    return GET<Product[]>(`/products${toQueryString(filters)}`);
  },
  get(id: string) {
    return GET<Product>(`/products/${id}`);
  },
  create(data: CreateProductPayload) {
    return POST<Product>("/products", data);
  },
  update(id: string, data: UpdateProductPayload) {
    return PATCH<Product>(`/products/${id}`, data);
  },
};
