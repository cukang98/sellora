import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireAuth } from "@/lib/auth";
import { getProducts, createProduct } from "@/lib/services/products";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status") ?? undefined;
    const categoryId = searchParams.get("categoryId") ?? undefined;
    const supplierId = searchParams.get("supplierId") ?? undefined;

    const products = await getProducts({ status, categoryId, supplierId });
    return NextResponse.json(products);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const product = await createProduct(body);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
