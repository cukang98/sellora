import { randomUUID } from "node:crypto";
import { prisma } from "../utils/db.js";

export async function getSuppliers(
  filters?: { status?: string },
  pagination?: { skip?: number; take?: number },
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

export async function createInvitedSupplier(data: {
  email: string;
  name?: string;
  companyName: string;
}) {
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
