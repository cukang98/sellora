// packages/api-client/src/endpoints/categories.ts
import type { Verbs } from "../client";
import type { Category } from "../types";

export type CategoriesApi = {
  list(): Promise<Category[]>;
  create(data: { name: string; slug: string }): Promise<Category>;
};

export function createCategoriesApi(verbs: Verbs): CategoriesApi {
  return {
    list: () => verbs.get<Category[]>("/categories"),
    create: (data) => verbs.post<Category>("/categories", data),
  };
}
