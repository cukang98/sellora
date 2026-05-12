// packages/api-client/src/errors.ts
import type { AxiosError } from "axios";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ServerErrorBody = { error?: string; msg?: string } | undefined;

export function normalizeAxiosError(error: AxiosError): ApiError {
  if (!error.response) {
    return new ApiError(error.message || "Network error", 0);
  }
  const status = error.response.status;
  const body = error.response.data as ServerErrorBody;
  const serverMessage = body?.msg ?? body?.error;

  if (status === 401) return new ApiError(serverMessage ?? "Unauthorized", 401, body);
  if (status === 403) return new ApiError(serverMessage ?? "Forbidden", 403, body);
  if (status >= 500) return new ApiError(serverMessage ?? "Server error", status, body);

  return new ApiError(serverMessage ?? "Request failed", status, body);
}
