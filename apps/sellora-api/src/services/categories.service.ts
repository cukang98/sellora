import type { CreateCategoryPayload, UpdateCategoryPayload } from "@sellora/shared";

import { prisma } from "../utils/db.js";
import { ApiError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import type { PaginationWindow } from "../utils/pagination.js";

export async function getCategories(pagination?: Pick<PaginationWindow, "skip" | "take">) {
  const [items, totalItem] = await prisma.$transaction([
    prisma.category.findMany({
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        children: { select: { id: true, name: true, slug: true } },
        _count: { select: { products: true } },
      },
      orderBy: { name: "asc" },
      skip: pagination?.skip,
      take: pagination?.take,
    }),
    prisma.category.count(),
  ]);

  return { items, totalItem };
}

export async function createCategory(data: CreateCategoryPayload) {
  if (data.parentId) {
    await assertCanUseParentCategory(data.parentId);
  }

  return prisma.category.create({ data });
}

export async function updateCategory(id: string, data: UpdateCategoryPayload) {
  if (data.parentId) {
    if (data.parentId === id) {
      throw new ApiError("Category cannot be its own parent", HTTP_STATUS.BAD_REQUEST);
    }

    await assertCanUseParentCategory(data.parentId);
  }

  return prisma.category.update({ where: { id }, data });
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({ where: { id } });
}

async function assertCanUseParentCategory(parentId: string) {
  const parent = await prisma.category.findUnique({
    where: { id: parentId },
    select: { parentId: true },
  });

  if (!parent) {
    throw new ApiError("Parent category not found", HTTP_STATUS.BAD_REQUEST);
  }

  if (parent.parentId) {
    throw new ApiError("Categories support two levels only", HTTP_STATUS.BAD_REQUEST);
  }
}
