// apps/sellora-admin/src/lib/api/client.ts
"use client";

import { createApiClient } from "@sellora/api-client";

declare global {
  interface Window {
    Clerk?: {
      session?: {
        getToken: (options?: unknown) => Promise<string | null>;
      } | null;
    };
  }
}

const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set");
}

export const api = createApiClient({
  baseURL,
  getToken: async () => {
    if (typeof window === "undefined") return null;

    return (await window.Clerk?.session?.getToken?.()) ?? null;
  },
  onUnauthorized: () => {
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
  },
});
