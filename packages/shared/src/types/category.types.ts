import type { PaginationParams } from "./api.types";

export type Category = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  parent?: Pick<Category, "id" | "name" | "slug"> | null;
  children?: Pick<Category, "id" | "name" | "slug">[];
  _count?: { products: number };
};

export type CategoryListParams = PaginationParams;

export type CreateCategoryPayload = {
  name: string;
  slug: string;
  parentId?: string;
};

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export type DeleteCategoryResult = {
  id: string;
};
