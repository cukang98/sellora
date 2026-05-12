// packages/api-client/src/endpoints/categories.ts
import type {
  Category,
  CategoryListParams,
  CreateCategoryPayload,
  DeleteCategoryResult,
  UpdateCategoryPayload,
} from "@sellora/shared";

import type { HttpClient } from "../client";
import { buildQueryString } from "../utils/api-helper";

export type CategoriesApi = {
  list(params?: CategoryListParams): Promise<Category[]>;
  create(data: CreateCategoryPayload): Promise<Category>;
  update(id: string, data: UpdateCategoryPayload): Promise<Category>;
  delete(id: string): Promise<DeleteCategoryResult>;
};

export function createCategoriesApi(http: HttpClient): CategoriesApi {
  return {
    list: (params) => {
      const query = buildQueryString(params);

      return http.get<Category[]>(`/categories${query}`);
    },
    create: (data) => http.post<Category>("/categories", data),
    update: (id, data) => http.patch<Category>(`/categories/${id}`, data),
    delete: (id) => http.delete<DeleteCategoryResult>(`/categories/${id}`),
  };
}
