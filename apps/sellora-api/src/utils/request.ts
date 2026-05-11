import type { Request } from "express";
import { ApiError } from "./errors.js";
import { HTTP_STATUS } from "./http-status.js";

export function getRequiredParam(req: Request, name: string): string {
  const value = req.params[name];

  if (!value || Array.isArray(value)) {
    throw new ApiError(
      `Missing route parameter: ${name}`,
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  return value;
}
