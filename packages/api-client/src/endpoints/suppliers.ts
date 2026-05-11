// packages/api-client/src/endpoints/suppliers.ts
import type { Verbs } from "../client";
import type { Supplier } from "../types";

export type SuppliersApi = {
  list(filters?: {
    status?: string;
    pageIndex?: number;
    pageSize?: number;
  }): Promise<Supplier[]>;
  get(id: string): Promise<Supplier>;
  invite(data: {
    email: string;
    name?: string;
    companyName: string;
  }): Promise<Supplier>;
  updateStatus(id: string, status: string): Promise<Supplier>;
};

export function createSuppliersApi(verbs: Verbs): SuppliersApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      if (filters?.pageIndex) params.set("pageIndex", String(filters.pageIndex));
      if (filters?.pageSize) params.set("pageSize", String(filters.pageSize));
      const qs = params.toString();
      return verbs.get<Supplier[]>(`/suppliers${qs ? `?${qs}` : ""}`);
    },
    get: (id) => verbs.get<Supplier>(`/suppliers/${id}`),
    invite: (data) => verbs.post<Supplier>("/suppliers", data),
    updateStatus: (id, status) =>
      verbs.patch<Supplier>(`/suppliers/${id}`, { status }),
  };
}
