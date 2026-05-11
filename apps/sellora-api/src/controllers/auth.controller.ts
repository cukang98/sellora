import type { RequestHandler } from "express";
import { createUser, deleteUser, updateUser } from "../services/users.service.js";
import { sendSuccess } from "../utils/response.js";

export const handleClerkWebhook: RequestHandler = async (req, res) => {
  const body = req.body as {
    type?: string;
    data?: {
      id: string;
      first_name?: string | null;
      last_name?: string | null;
      email_addresses?: { email_address?: string }[];
      public_metadata?: { role?: string };
    };
  };

  const data = body.data;

  if (!data) {
    sendSuccess(res, { processed: false });

    return;
  }

  const name = `${data.first_name ?? ""} ${data.last_name ?? ""}`.trim() || undefined;

  switch (body.type) {
    case "user.created":
      await createUser({
        clerkId: data.id,
        email: data.email_addresses?.[0]?.email_address ?? "",
        name,
        role: data.public_metadata?.role ?? "customer",
      });
      break;

    case "user.updated":
      await updateUser(data.id, {
        email: data.email_addresses?.[0]?.email_address,
        name,
        role: data.public_metadata?.role,
      });
      break;

    case "user.deleted":
      await deleteUser(data.id);
      break;
  }

  sendSuccess(res, { processed: true });
};
