import { prisma } from "../utils/db.js";

export async function getProducts(
  filters?: {
    status?: string;
    categoryId?: string;
    supplierId?: string;
  },
  pagination?: { skip?: number; take?: number },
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
