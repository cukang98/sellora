import { auth } from "@clerk/nextjs/server";
import { createApiClient } from "@sellora/api-client";

const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set");
}

export const api = createApiClient({
  baseURL,
  getToken: async () => {
    const { getToken } = await auth();

    return getToken();
  },
});
