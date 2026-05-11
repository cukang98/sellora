import type { Supplier } from "@sellora/api-client";
import { GET, PATCH, POST, toQueryString } from "../request";

export type SupplierFilters = {
  status?: string;
  pageIndex?: number;
  pageSize?: number;
};

export type InviteSupplierPayload = {
  email: string;
  name?: string;
  companyName: string;
};

export const suppliersService = {
  list(filters?: SupplierFilters) {
    return GET<Supplier[]>(`/suppliers${toQueryString(filters)}`);
  },
  get(id: string) {
    return GET<Supplier>(`/suppliers/${id}`);
  },
  invite(data: InviteSupplierPayload) {
    return POST<Supplier>("/suppliers", data);
  },
  updateStatus(id: string, status: string) {
    return PATCH<Supplier>(`/suppliers/${id}`, { status });
  },
};
