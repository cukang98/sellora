import { randomUUID } from "node:crypto";
import type {
  InviteSupplierPayload,
  SupplierListParams,
  UpdateSupplierProfilePayload,
} from "@sellora/shared";

import { prisma } from "../utils/db.js";
import type { PaginationWindow } from "../utils/pagination.js";

export async function getSuppliers(
  filters?: SupplierListParams,
  pagination?: Pick<PaginationWindow, "skip" | "take">,
) {
  const where = {
    ...(filters?.status && { status: filters.status }),
  };

  const [items, totalItem] = await prisma.$transaction([
    prisma.supplier.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { products: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: pagination?.skip,
      take: pagination?.take,
    }),
    prisma.supplier.count({ where }),
  ]);

  return { items, totalItem };
}

export async function getSupplierById(id: string) {
  return prisma.supplier.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      products: true,
    },
  });
}

export async function createSupplier(data: {
  userId: string;
  companyName: string;
}) {
  return prisma.supplier.create({ data });
}

export async function createInvitedSupplier(data: InviteSupplierPayload) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        clerkId: `invite_${randomUUID()}`,
        email: data.email,
        name: data.name,
        role: "supplier",
      },
    });

    return tx.supplier.create({
      data: {
        userId: user.id,
        companyName: data.companyName,
        profileImageUrl: data.profileImageUrl,
        deliveryOptions: data.deliveryOptions ?? [],
        countryCode: data.countryCode,
        contactNumber: data.contactNumber,
        status: "pending",
      },
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { products: true } },
      },
    });
  });
}

export async function updateSupplierStatus(id: string, status: string) {
  return prisma.supplier.update({
    where: { id },
    data: { status },
  });
}

export async function updateSupplierProfile(id: string, data: UpdateSupplierProfilePayload) {
  return prisma.supplier.update({
    where: { id },
    data,
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { products: true } },
    },
  });
}
