import type {
  Category,
  CategoryListParams,
  CreateCategoryPayload,
  DeleteCategoryResult,
  UpdateCategoryPayload,
} from "@sellora/api-client";
import { DELETE, GET, PATCH, POST, toQueryString } from "../request";

export type CategoryFilters = CategoryListParams;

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
    return DELETE<DeleteCategoryResult>(`/categories/${id}`);
  },
};
