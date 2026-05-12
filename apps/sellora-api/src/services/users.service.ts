import type { CreateUserPayload } from "@sellora/shared";

import { prisma } from "../utils/db.js";
import type { PaginationWindow } from "../utils/pagination.js";

export async function getUsers(pagination?: Pick<PaginationWindow, "skip" | "take">) {
  const [items, totalItem] = await prisma.$transaction([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      skip: pagination?.skip,
      take: pagination?.take,
    }),
    prisma.user.count(),
  ]);

  return { items, totalItem };
}

export async function getUserByClerkId(clerkId: string) {
  return prisma.user.findUnique({
    where: { clerkId },
    include: { supplier: true },
  });
}

export async function createUser(data: CreateUserPayload & { clerkId: string }) {
  return prisma.user.create({ data });
}

export async function updateUser(
  clerkId: string,
  data: { email?: string; name?: string; role?: string },
) {
  return prisma.user.update({
    where: { clerkId },
    data,
  });
}

export async function deleteUser(clerkId: string) {
  return prisma.user.delete({
    where: { clerkId },
  });
}
