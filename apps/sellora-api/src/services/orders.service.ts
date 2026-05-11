import { prisma } from "../utils/db.js";

export async function getOrders(
  filters?: {
    userId?: string;
    status?: string;
  },
  pagination?: { skip?: number; take?: number },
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
