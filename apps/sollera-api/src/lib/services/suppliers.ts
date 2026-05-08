import { prisma } from "@/lib/db";

export async function getSuppliers(filters?: { status?: string }) {
  return prisma.supplier.findMany({
    where: {
      ...(filters?.status && { status: filters.status }),
    },
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { products: true } },
    },
    orderBy: { createdAt: "desc" },
  });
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

export async function updateSupplierStatus(id: string, status: string) {
  return prisma.supplier.update({
    where: { id },
    data: { status },
  });
}
