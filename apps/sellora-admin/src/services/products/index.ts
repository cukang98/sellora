import type {
  CreateProductPayload,
  Product,
  ProductListParams,
  UpdateProductPayload,
} from "@sellora/api-client";
import { GET, PATCH, POST, toQueryString } from "../request";

export type ProductFilters = ProductListParams;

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
