// packages/api-client/src/endpoints/categories.ts
import type { Verbs } from "../client";
import type { Category } from "../types";

export type CategoriesApi = {
  list(filters?: { pageIndex?: number; pageSize?: number }): Promise<Category[]>;
  create(data: { name: string; slug: string }): Promise<Category>;
  update(
    id: string,
    data: Partial<{ name: string; slug: string }>,
  ): Promise<Category>;
  delete(id: string): Promise<{ id: string }>;
};

export function createCategoriesApi(verbs: Verbs): CategoriesApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.pageIndex) params.set("pageIndex", String(filters.pageIndex));
      if (filters?.pageSize) params.set("pageSize", String(filters.pageSize));
      const qs = params.toString();
      return verbs.get<Category[]>(`/categories${qs ? `?${qs}` : ""}`);
    },
    create: (data) => verbs.post<Category>("/categories", data),
    update: (id, data) => verbs.patch<Category>(`/categories/${id}`, data),
    delete: (id) => verbs.delete<{ id: string }>(`/categories/${id}`),
  };
}
