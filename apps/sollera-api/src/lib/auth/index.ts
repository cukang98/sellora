import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { Role } from "@sollera/shared";

export async function getAuthUser() {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    return null;
  }

  return {
    clerkId: userId,
    role: (sessionClaims?.metadata as { role?: Role })?.role ?? "customer",
  };
}

export async function requireAuth() {
  const user = await getAuthUser();

  if (!user) {
    throw new AuthError("Unauthorized", 401);
  }

  return user;
}

export async function requireRole(...roles: Role[]) {
  const user = await requireAuth();

  if (!roles.includes(user.role)) {
    throw new AuthError("Forbidden", 403);
  }

  return user;
}

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof AuthError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.statusCode },
    );
  }

  console.error("API Error:", error);
  return NextResponse.json(
    { error: "Internal server error" },
    { status: 500 },
  );
}
