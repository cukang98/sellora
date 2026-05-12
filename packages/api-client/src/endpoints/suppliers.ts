// packages/api-client/src/endpoints/suppliers.ts
import type {
  InviteSupplierPayload,
  Supplier,
  SupplierListParams,
  UpdateSupplierProfilePayload,
} from "@sellora/shared";

import type { HttpClient } from "../client";
import { buildQueryString } from "../utils/api-helper";

export type SuppliersApi = {
  list(params?: SupplierListParams): Promise<Supplier[]>;
  get(id: string): Promise<Supplier>;
  invite(data: InviteSupplierPayload): Promise<Supplier>;
  update(id: string, data: UpdateSupplierProfilePayload): Promise<Supplier>;
  updateStatus(id: string, status: string): Promise<Supplier>;
};

export function createSuppliersApi(http: HttpClient): SuppliersApi {
  return {
    list: (params) => {
      const query = buildQueryString(params);

      return http.get<Supplier[]>(`/suppliers${query}`);
    },
    get: (id) => http.get<Supplier>(`/suppliers/${id}`),
    invite: (data) => http.post<Supplier>("/suppliers", data),
    update: (id, data) => http.patch<Supplier>(`/suppliers/${id}/profile`, data),
    updateStatus: (id, status) => http.patch<Supplier>(`/suppliers/${id}`, { status }),
  };
}
