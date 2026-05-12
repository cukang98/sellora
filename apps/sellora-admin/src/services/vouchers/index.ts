import type {
  CreateVoucherPayload,
  UpdateVoucherPayload,
  Voucher,
  VoucherListParams,
} from "@sellora/api-client";
import { GET, PATCH, POST, DELETE, toQueryString } from "../request";

export type VoucherFilters = VoucherListParams;

export const vouchersService = {
  list(filters?: VoucherFilters) {
    return GET<Voucher[]>(`/vouchers${toQueryString(filters)}`);
  },
  get(id: string) {
    return GET<Voucher>(`/vouchers/${id}`);
  },
  create(data: CreateVoucherPayload) {
    return POST<Voucher>("/vouchers", data);
  },
  update(id: string, data: UpdateVoucherPayload) {
    return PATCH<Voucher>(`/vouchers/${id}`, data);
  },
  delete(id: string) {
    return DELETE<void>(`/vouchers/${id}`);
  },
  validate(code: string, purchaseAmount: number) {
    return POST<{ valid: boolean; discount: number; message?: string }>(
      "/vouchers/validate",
      { code, purchaseAmount },
    );
  },
};