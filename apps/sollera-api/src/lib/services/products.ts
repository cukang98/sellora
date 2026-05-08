import { prisma } from "@/lib/db";

export async function getProducts(filters?: {
  status?: string;
  categoryId?: string;
  supplierId?: string;
}) {
  return prisma.product.findMany({
    where: {
      ...(filters?.status && { status: filters.status }),
      ...(filters?.categoryId && { categoryId: filters.categoryId }),
      ...(filters?.supplierId && { supplierId: filters.supplierId }),
    },
    include: {
      supplier: { select: { companyName: true } },
      category: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      supplier: { select: { companyName: true } },
      category: { select: { name: true, slug: true } },
    },
  });
}

export async function createProduct(data: {
  supplierId: string;
  name: string;
  description?: string;
  price: number;
  categoryId?: string;
  images?: string[];
}) {
  return prisma.product.create({
    data: {
      ...data,
      price: data.price,
    },
  });
}

export async function updateProduct(
  id: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    categoryId?: string;
    status?: string;
    images?: string[];
  },
) {
  return prisma.product.update({
    where: { id },
    data,
  });
}
