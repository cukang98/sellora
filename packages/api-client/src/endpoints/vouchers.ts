// packages/api-client/src/endpoints/vouchers.ts
import type {
  CreateVoucherPayload,
  UpdateVoucherPayload,
  Voucher,
  VoucherListParams,
} from "@sellora/shared";

import type { HttpClient } from "../client";
import { buildQueryString } from "../utils/api-helper";

export type VouchersApi = {
  list(params?: VoucherListParams): Promise<Voucher[]>;
  get(id: string): Promise<Voucher>;
  create(data: CreateVoucherPayload): Promise<Voucher>;
  update(id: string, data: UpdateVoucherPayload): Promise<Voucher>;
  delete(id: string): Promise<void>;
  validate(
    code: string,
    purchaseAmount: number,
  ): Promise<{ valid: boolean; discount: number; message?: string }>;
};

export function createVouchersApi(http: HttpClient): VouchersApi {
  return {
    list: (params) => {
      const query = buildQueryString(params);

      return http.get<Voucher[]>(`/vouchers${query}`);
    },
    get: (id) => http.get<Voucher>(`/vouchers/${id}`),
    create: (data) => http.post<Voucher>("/vouchers", data),
    update: (id, data) => http.patch<Voucher>(`/vouchers/${id}`, data),
    delete: (id) => http.delete<void>(`/vouchers/${id}`),
    validate: (code, purchaseAmount) =>
      http.post<{ valid: boolean; discount: number; message?: string }>(
        "/vouchers/validate",
        { code, purchaseAmount },
      ),
  };
}