// packages/api-client/src/index.ts
export {
  createApiClient,
  type ApiClient,
  type ApiClientConfig,
  type Verbs,
} from "./client";
export { ApiError } from "./errors";
export type {
  User,
  Supplier,
  Category,
  Product,
  Order,
  OrderItem,
} from "./types";
export type { ProductsApi } from "./endpoints/products";
export type { OrdersApi } from "./endpoints/orders";
export type { SuppliersApi } from "./endpoints/suppliers";
export type { UsersApi } from "./endpoints/users";
export type { CategoriesApi } from "./endpoints/categories";
