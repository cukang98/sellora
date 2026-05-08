import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireAuth } from "@/lib/auth";
import { getOrders, createOrder } from "@/lib/services/orders";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status") ?? undefined;

    if (user.role === "admin") {
      const orders = await getOrders({ status });
      return NextResponse.json(orders);
    }

    const dbUser = await prisma.user.findUnique({
      where: { clerkId: user.clerkId },
    });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const orders = await getOrders({ userId: dbUser.id, status });
    return NextResponse.json(orders);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: user.clerkId },
    });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    const order = await createOrder({
      userId: dbUser.id,
      total: body.total,
      items: body.items,
    });
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
