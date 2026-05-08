import { NextRequest, NextResponse } from "next/server";
import {
  createUser,
  updateUser,
  deleteUser,
} from "@/lib/services/users";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { type, data } = body;

  try {
    switch (type) {
      case "user.created":
        await createUser({
          clerkId: data.id,
          email: data.email_addresses[0]?.email_address ?? "",
          name: `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim() || null,
          role: data.public_metadata?.role ?? "customer",
        });
        break;

      case "user.updated":
        await updateUser(data.id, {
          email: data.email_addresses[0]?.email_address,
          name: `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim() || undefined,
          role: data.public_metadata?.role,
        });
        break;

      case "user.deleted":
        await deleteUser(data.id);
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
