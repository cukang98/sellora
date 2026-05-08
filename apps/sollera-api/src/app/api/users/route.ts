import { NextResponse } from "next/server";
import { requireRole, handleApiError } from "@/lib/auth";
import { getUsers } from "@/lib/services/users";

export async function GET() {
  try {
    await requireRole("admin");
    const users = await getUsers();
    return NextResponse.json(users);
  } catch (error) {
    return handleApiError(error);
  }
}
