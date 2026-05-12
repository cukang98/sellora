import type { PaginationParams } from "./api.types";

export type Voucher = {
  id: string;
  code: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: string;
  minPurchase: string | null;
  maxDiscount: string | null;
  validFrom: string | null;
  validUntil: string | null;
  usageLimit: number | null;
  usageCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DiscountType = "percentage" | "fixed";

export type VoucherListParams = PaginationParams & {
  isActive?: boolean;
  discountType?: DiscountType;
};

export type CreateVoucherPayload = {
  code: string;
  description?: string;
  discountType?: DiscountType;
  discountValue: number;
  minPurchase?: number;
  maxDiscount?: number;
  validFrom?: string;
  validUntil?: string;
  usageLimit?: number;
  isActive?: boolean;
};

export type UpdateVoucherPayload = Partial<{
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minPurchase: number;
  maxDiscount: number;
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  isActive: boolean;
}>;