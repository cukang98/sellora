import { prisma } from "@/lib/db";

export async function getUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserByClerkId(clerkId: string) {
  return prisma.user.findUnique({
    where: { clerkId },
    include: { supplier: true },
  });
}

export async function createUser(data: {
  clerkId: string;
  email: string;
  name?: string;
  role?: string;
}) {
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
