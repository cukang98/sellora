// packages/api-client/src/endpoints/products.ts
import type { Verbs } from "../client";
import type { Product } from "../types";

export type ProductsApi = {
  list(filters?: {
    status?: string;
    categoryId?: string;
    supplierId?: string;
    pageIndex?: number;
    pageSize?: number;
  }): Promise<Product[]>;
  get(id: string): Promise<Product>;
  create(data: {
    supplierId: string;
    name: string;
    description?: string;
    price: number;
    categoryId?: string;
    images?: string[];
  }): Promise<Product>;
  update(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      price: number;
      categoryId: string;
      status: string;
      images: string[];
    }>,
  ): Promise<Product>;
};

export function createProductsApi(verbs: Verbs): ProductsApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      if (filters?.categoryId) params.set("categoryId", filters.categoryId);
      if (filters?.supplierId) params.set("supplierId", filters.supplierId);
      if (filters?.pageIndex) params.set("pageIndex", String(filters.pageIndex));
      if (filters?.pageSize) params.set("pageSize", String(filters.pageSize));
      const qs = params.toString();
      return verbs.get<Product[]>(`/products${qs ? `?${qs}` : ""}`);
    },
    get: (id) => verbs.get<Product>(`/products/${id}`),
    create: (data) => verbs.post<Product>("/products", data),
    update: (id, data) => verbs.patch<Product>(`/products/${id}`, data),
  };
}
