import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireRole } from "@/lib/auth";
import {
  getCategories,
  createCategory,
} from "@/lib/services/categories";

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json(categories);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole("admin");
    const body = await request.json();
    const category = await createCategory(body);
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
