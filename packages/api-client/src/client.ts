// packages/api-client/src/client.ts
import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import type { ApiResponse } from "@sellora/shared";

import { ApiError, normalizeAxiosError } from "./errors";

import { createProductsApi, type ProductsApi } from "./endpoints/products";
import { createOrdersApi, type OrdersApi } from "./endpoints/orders";
import { createSuppliersApi, type SuppliersApi } from "./endpoints/suppliers";
import { createUsersApi, type UsersApi } from "./endpoints/users";
import { createCategoriesApi, type CategoriesApi } from "./endpoints/categories";
import { createVouchersApi, type VouchersApi } from "./endpoints/vouchers";

export type ApiClientConfig = {
  baseURL: string;
  getToken: () => Promise<string | null>;
  onUnauthorized?: () => void;
};

/**
 * Minimal HTTP wrapper used by endpoint modules.
 *
 * This hides Axios response shape and always returns the unwrapped API data.
 * Endpoint modules should depend on this type instead of Axios directly.
 */
export type HttpClient = {
  get<T>(path: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(path: string, config?: AxiosRequestConfig): Promise<T>;
};

export type ApiClient = HttpClient & {
  raw: AxiosInstance;
  products: ProductsApi;
  orders: OrdersApi;
  suppliers: SuppliersApi;
  users: UsersApi;
  categories: CategoriesApi;
  vouchers: VouchersApi;
};

function isApiResponse<T>(payload: unknown): payload is ApiResponse<T> {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const body = payload as Record<string, unknown>;

  return (
    typeof body.success === "boolean" &&
    "data" in body &&
    typeof body.msg === "string" &&
    typeof body.code === "number"
  );
}

function unwrapApiResponse<T>(payload: ApiResponse<T> | T): T {
  if (!isApiResponse<T>(payload)) {
    return payload as T;
  }

  if (payload.success) {
    return payload.data;
  }

  throw new ApiError(payload.msg, payload.code, payload);
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  const instance = axios.create({
    baseURL: config.baseURL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  instance.interceptors.request.use(async (request) => {
    const token = await config.getToken();

    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }

    return request;
  });

  instance.interceptors.response.use(
    (response) => response,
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

  const http: HttpClient = {
    get: <T>(path: string, requestConfig?: AxiosRequestConfig) =>
      instance.get(path, requestConfig).then((response) => {
        return unwrapApiResponse<T>(response.data);
      }),

    post: <T>(path: string, data?: unknown, requestConfig?: AxiosRequestConfig) =>
      instance.post(path, data, requestConfig).then((response) => {
        return unwrapApiResponse<T>(response.data);
      }),

    put: <T>(path: string, data?: unknown, requestConfig?: AxiosRequestConfig) =>
      instance.put(path, data, requestConfig).then((response) => {
        return unwrapApiResponse<T>(response.data);
      }),

    patch: <T>(path: string, data?: unknown, requestConfig?: AxiosRequestConfig) =>
      instance.patch(path, data, requestConfig).then((response) => {
        return unwrapApiResponse<T>(response.data);
      }),

    delete: <T>(path: string, requestConfig?: AxiosRequestConfig) =>
      instance.delete(path, requestConfig).then((response) => {
        return unwrapApiResponse<T>(response.data);
      }),
  };

  return {
    raw: instance,
    ...http,
    products: createProductsApi(http),
    orders: createOrdersApi(http),
    suppliers: createSuppliersApi(http),
    users: createUsersApi(http),
    categories: createCategoriesApi(http),
    vouchers: createVouchersApi(http),
  };
}
