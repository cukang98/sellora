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

export const request = createApiClient({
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

export const GET = request.get;
export const POST = request.post;
export const PUT = request.put;
export const PATCH = request.patch;
export const DELETE = request.delete;

export function toQueryString(
  filters?: Record<string, string | number | boolean | null | undefined>,
) {
  const params = new URLSearchParams();

  Object.entries(filters ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const queryString = params.toString();

  return queryString ? `?${queryString}` : "";
}
