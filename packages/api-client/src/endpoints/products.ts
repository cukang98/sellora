// packages/api-client/src/endpoints/products.ts
import type {
  CreateProductPayload,
  Product,
  ProductListParams,
  UpdateProductPayload,
} from "@sellora/shared";

import type { HttpClient } from "../client";
import { buildQueryString } from "../utils/api-helper";

export type ProductsApi = {
  list(params?: ProductListParams): Promise<Product[]>;
  get(id: string): Promise<Product>;
  create(data: CreateProductPayload): Promise<Product>;
  update(id: string, data: UpdateProductPayload): Promise<Product>;
};

export function createProductsApi(http: HttpClient): ProductsApi {
  return {
    list: (params) => {
      const query = buildQueryString(params);

      return http.get<Product[]>(`/products${query}`);
    },
    get: (id) => http.get<Product>(`/products/${id}`),
    create: (data) => http.post<Product>("/products", data),
    update: (id, data) => http.patch<Product>(`/products/${id}`, data),
  };
}
