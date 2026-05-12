import type { CreateProductPayload, ProductListParams, UpdateProductPayload } from "@sellora/shared";

import { prisma } from "../utils/db.js";
import type { PaginationWindow } from "../utils/pagination.js";

export async function getProducts(
  filters?: ProductListParams,
  pagination?: Pick<PaginationWindow, "skip" | "take">,
) {
  const where = {
    ...(filters?.status && { status: filters.status }),
    ...(filters?.categoryId && { categoryId: filters.categoryId }),
    ...(filters?.supplierId && { supplierId: filters.supplierId }),
  };

  const [items, totalItem] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: {
        supplier: { select: { companyName: true } },
        category: { select: { name: true, slug: true } },
        categories: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: pagination?.skip,
      take: pagination?.take,
    }),
    prisma.product.count({ where }),
  ]);

  return { items, totalItem };
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      supplier: { select: { companyName: true } },
      category: { select: { name: true, slug: true } },
      categories: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function createProduct(data: CreateProductPayload) {
  const { categoryIds, ...productData } = data;

  return prisma.product.create({
    data: {
      ...productData,
      categoryId: productData.categoryId ?? categoryIds?.[0],
      coverImageUrl: productData.coverImageUrl ?? productData.images?.[0],
      categories: categoryIds
        ? {
            connect: categoryIds.map((id) => ({ id })),
          }
        : undefined,
    },
  });
}

export async function updateProduct(id: string, data: UpdateProductPayload) {
  const { categoryIds, ...productData } = data;

  return prisma.product.update({
    where: { id },
    data: {
      ...productData,
      categoryId: categoryIds ? (categoryIds[0] ?? null) : productData.categoryId,
      categories: categoryIds
        ? {
            set: categoryIds.map((categoryId) => ({ id: categoryId })),
          }
        : undefined,
    },
  });
}
