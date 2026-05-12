// packages/api-client/src/index.ts
export { createApiClient, type ApiClient, type ApiClientConfig, type HttpClient } from "./client";
export { ApiError } from "./errors";
export type {
  ApiFailure,
  ApiResponse,
  ApiSuccess,
  Category,
  CategoryListParams,
  CreateCategoryPayload,
  CreateOrderItemPayload,
  CreateOrderPayload,
  CreateProductPayload,
  CreateUserPayload,
  CreateVoucherPayload,
  DeleteCategoryResult,
  DiscountType,
  InviteSupplierPayload,
  Order,
  OrderItem,
  OrderListParams,
  PageMeta,
  PaginationParams,
  Product,
  ProductListParams,
  StatusUpdatePayload,
  Supplier,
  SupplierListParams,
  UpdateCategoryPayload,
  UpdateProductPayload,
  UpdateSupplierProfilePayload,
  UpdateVoucherPayload,
  User,
  UserListParams,
  Voucher,
  VoucherListParams,
} from "@sellora/shared";
export type { ProductsApi } from "./endpoints/products";
export type { OrdersApi } from "./endpoints/orders";
export type { SuppliersApi } from "./endpoints/suppliers";
export type { UsersApi } from "./endpoints/users";
export type { CategoriesApi } from "./endpoints/categories";
export type { VouchersApi } from "./endpoints/vouchers";
