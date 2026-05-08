import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireRole } from "@/lib/auth";
import { getSuppliers } from "@/lib/services/suppliers";

export async function GET(request: NextRequest) {
  try {
    await requireRole("admin");
    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status") ?? undefined;
    const suppliers = await getSuppliers({ status });
    return NextResponse.json(suppliers);
  } catch (error) {
    return handleApiError(error);
  }
}
