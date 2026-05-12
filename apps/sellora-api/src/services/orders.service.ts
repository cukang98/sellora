import type { CreateOrderPayload, OrderListParams } from "@sellora/shared";

import { prisma } from "../utils/db.js";
import type { PaginationWindow } from "../utils/pagination.js";

type OrderFilters = OrderListParams & {
  userId?: string;
};

type CreateOrderForUserPayload = CreateOrderPayload & {
  userId: string;
};

export async function getOrders(
  filters?: OrderFilters,
  pagination?: Pick<PaginationWindow, "skip" | "take">,
) {
  const where = {
    ...(filters?.userId && { userId: filters.userId }),
    ...(filters?.status && { status: filters.status }),
  };

  const [items, totalItem] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        items: {
          include: {
            product: { select: { name: true, images: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: pagination?.skip,
      take: pagination?.take,
    }),
    prisma.order.count({ where }),
  ]);

  return { items, totalItem };
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: {
          product: {
            select: {
              name: true,
              images: true,
              supplier: { select: { companyName: true } },
            },
          },
        },
      },
    },
  });
}

export async function createOrder(data: CreateOrderForUserPayload) {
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
