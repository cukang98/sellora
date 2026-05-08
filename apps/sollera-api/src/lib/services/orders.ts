import { prisma } from "@/lib/db";

export async function getOrders(filters?: {
  userId?: string;
  status?: string;
}) {
  return prisma.order.findMany({
    where: {
      ...(filters?.userId && { userId: filters.userId }),
      ...(filters?.status && { status: filters.status }),
    },
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: {
          product: { select: { name: true, images: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: {
          product: {
            select: { name: true, images: true, supplier: { select: { companyName: true } } },
          },
        },
      },
    },
  });
}

export async function createOrder(data: {
  userId: string;
  total: number;
  items: { productId: string; quantity: number; price: number }[];
}) {
  return prisma.order.create({
    data: {
      userId: data.userId,
      total: data.total,
      items: {
        create: data.items,
      },
    },
    include: { items: true },
  });
}

export async function updateOrderStatus(id: string, status: string) {
  return prisma.order.update({
    where: { id },
    data: { status },
  });
}
