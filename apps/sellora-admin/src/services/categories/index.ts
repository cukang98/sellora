import type { Category } from "@sellora/api-client";
import { DELETE, GET, PATCH, POST, toQueryString } from "../request";

export type CategoryFilters = {
  pageIndex?: number;
  pageSize?: number;
};

export type CreateCategoryPayload = {
  name: string;
  slug: string;
};

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export const categoriesService = {
  list(filters?: CategoryFilters) {
    return GET<Category[]>(`/categories${toQueryString(filters)}`);
  },
  create(data: CreateCategoryPayload) {
    return POST<Category>("/categories", data);
  },
  update(id: string, data: UpdateCategoryPayload) {
    return PATCH<Category>(`/categories/${id}`, data);
  },
  delete(id: string) {
    return DELETE<{ id: string }>(`/categories/${id}`);
  },
};
