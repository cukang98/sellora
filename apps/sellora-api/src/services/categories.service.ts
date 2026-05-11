import { prisma } from "../utils/db.js";

export async function getCategories(pagination?: { skip?: number; take?: number }) {
  const [items, totalItem] = await prisma.$transaction([
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
      skip: pagination?.skip,
      take: pagination?.take,
    }),
    prisma.category.count(),
  ]);

  return { items, totalItem };
}

export async function createCategory(data: { name: string; slug: string }) {
  return prisma.category.create({ data });
}

export async function updateCategory(
  id: string,
  data: { name?: string; slug?: string },
) {
  return prisma.category.update({ where: { id }, data });
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({ where: { id } });
}
