// packages/api-client/src/client.ts
import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosError,
} from "axios";
import { ApiError, normalizeAxiosError } from "./errors";
import type { ApiResponse } from "./types";
import { createProductsApi, type ProductsApi } from "./endpoints/products";
import { createOrdersApi, type OrdersApi } from "./endpoints/orders";
import { createSuppliersApi, type SuppliersApi } from "./endpoints/suppliers";
import { createUsersApi, type UsersApi } from "./endpoints/users";
import { createCategoriesApi, type CategoriesApi } from "./endpoints/categories";

export type ApiClientConfig = {
  baseURL: string;
  getToken: () => Promise<string | null>;
  onUnauthorized?: () => void;
};

export type Verbs = {
  get<T>(path: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(path: string, config?: AxiosRequestConfig): Promise<T>;
};

export type ApiClient = Verbs & {
  axios: AxiosInstance;
  products: ProductsApi;
  orders: OrdersApi;
  suppliers: SuppliersApi;
  users: UsersApi;
  categories: CategoriesApi;
};

function isApiResponse<T>(payload: unknown): payload is ApiResponse<T> {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  return (
    "success" in payload &&
    "data" in payload &&
    "msg" in payload &&
    "code" in payload
  );
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  const instance = axios.create({
    baseURL: config.baseURL,
    headers: { "Content-Type": "application/json" },
  });

  instance.interceptors.request.use(async (req) => {
    const token = await config.getToken();
    if (token) {
      req.headers.set("Authorization", `Bearer ${token}`);
    }
    return req;
  });

  instance.interceptors.response.use(
    (res) => res,
    (error: AxiosError) => {
      const apiError = normalizeAxiosError(error);
      if (apiError.status === 401) {
        config.onUnauthorized?.();
      } else {
        console.error(`[api-client] ${apiError.status} ${apiError.message}`);
      }
      return Promise.reject(apiError);
    },
  );

  const unwrap = <T>(payload: ApiResponse<T> | T): T => {
    if (isApiResponse<T>(payload)) {
      if (payload.success) {
        return payload.data;
      }

      throw new ApiError(payload.msg, payload.code, payload);
    }

    return payload as T;
  };

  const verbs: Verbs = {
    get: <T>(path: string, c?: AxiosRequestConfig) =>
      instance.get(path, c).then((r) => unwrap<T>(r.data)),
    post: <T>(path: string, data?: unknown, c?: AxiosRequestConfig) =>
      instance.post(path, data, c).then((r) => unwrap<T>(r.data)),
    put: <T>(path: string, data?: unknown, c?: AxiosRequestConfig) =>
      instance.put(path, data, c).then((r) => unwrap<T>(r.data)),
    patch: <T>(path: string, data?: unknown, c?: AxiosRequestConfig) =>
      instance.patch(path, data, c).then((r) => unwrap<T>(r.data)),
    delete: <T>(path: string, c?: AxiosRequestConfig) =>
      instance.delete(path, c).then((r) => unwrap<T>(r.data)),
  };

  return {
    axios: instance,
    ...verbs,
    products: createProductsApi(verbs),
    orders: createOrdersApi(verbs),
    suppliers: createSuppliersApi(verbs),
    users: createUsersApi(verbs),
    categories: createCategoriesApi(verbs),
  };
}
