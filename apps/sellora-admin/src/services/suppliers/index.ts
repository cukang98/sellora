import type {
  InviteSupplierPayload,
  Supplier,
  SupplierListParams,
  UpdateSupplierProfilePayload,
} from "@sellora/api-client";
import { GET, PATCH, POST, toQueryString } from "../request";

export type SupplierFilters = SupplierListParams;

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
  update(id: string, data: UpdateSupplierProfilePayload) {
    return PATCH<Supplier>(`/suppliers/${id}/profile`, data);
  },
  updateStatus(id: string, status: string) {
    return PATCH<Supplier>(`/suppliers/${id}`, { status });
  },
};
