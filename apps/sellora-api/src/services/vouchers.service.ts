import type {
  CreateVoucherPayload,
  UpdateVoucherPayload,
  VoucherListParams,
} from "@sellora/shared";

import { prisma } from "../utils/db.js";
import type { PaginationWindow } from "../utils/pagination.js";

export async function getVouchers(
  filters?: VoucherListParams,
  pagination?: Pick<PaginationWindow, "skip" | "take">,
) {
  const where = {
    ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
    ...(filters?.discountType && { discountType: filters.discountType }),
  };

  const [items, totalItem] = await prisma.$transaction([
    prisma.voucher.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: pagination?.skip,
      take: pagination?.take,
    }),
    prisma.voucher.count({ where }),
  ]);

  return { items, totalItem };
}

export async function getVoucherById(id: string) {
  return prisma.voucher.findUnique({
    where: { id },
  });
}

export async function getVoucherByCode(code: string) {
  return prisma.voucher.findUnique({
    where: { code: code.toUpperCase() },
  });
}

export async function createVoucher(data: CreateVoucherPayload) {
  return prisma.voucher.create({
    data: {
      ...data,
      code: data.code.toUpperCase(),
    },
  });
}

export async function updateVoucher(id: string, data: UpdateVoucherPayload) {
  const { code, ...updateData } = data;

  return prisma.voucher.update({
    where: { id },
    data: code
      ? {
          ...updateData,
          code: code.toUpperCase(),
        }
      : updateData,
  });
}

export async function deleteVoucher(id: string) {
  return prisma.voucher.delete({
    where: { id },
  });
}

export async function incrementVoucherUsage(id: string) {
  return prisma.voucher.update({
    where: { id },
    data: {
      usageCount: { increment: 1 },
    },
  });
}

export async function validateVoucher(
  code: string,
  purchaseAmount: number,
): Promise<{
  valid: boolean;
  discount: number;
  message?: string;
}> {
  const voucher = await getVoucherByCode(code);

  if (!voucher) {
    return { valid: false, discount: 0, message: "Voucher not found" };
  }

  if (!voucher.isActive) {
    return { valid: false, discount: 0, message: "Voucher is inactive" };
  }

  const now = new Date();

  if (voucher.validFrom && new Date(voucher.validFrom) > now) {
    return { valid: false, discount: 0, message: "Voucher is not yet valid" };
  }

  if (voucher.validUntil && new Date(voucher.validUntil) < now) {
    return { valid: false, discount: 0, message: "Voucher has expired" };
  }

  if (
    voucher.usageLimit !== null &&
    voucher.usageLimit !== undefined &&
    voucher.usageCount >= voucher.usageLimit
  ) {
    return { valid: false, discount: 0, message: "Voucher usage limit reached" };
  }

  if (
    voucher.minPurchase &&
    Number(voucher.minPurchase) > purchaseAmount
  ) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum purchase of ${voucher.minPurchase} required`,
    };
  }

  let discount = 0;

  if (voucher.discountType === "percentage") {
    discount =
      (purchaseAmount * Number(voucher.discountValue)) / 100;

    if (voucher.maxDiscount) {
      discount = Math.min(discount, Number(voucher.maxDiscount));
    }
  } else {
    discount = Number(voucher.discountValue);
  }

  return { valid: true, discount };
}