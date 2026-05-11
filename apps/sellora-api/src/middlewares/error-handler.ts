import type { ErrorRequestHandler, RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ApiError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { sendError } from "../utils/response.js";

export const notFoundHandler: RequestHandler = (_req, res) => {
  sendError(res, "Route not found", HTTP_STATUS.NOT_FOUND);
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ApiError) {
    sendError(res, error.message, error.statusCode);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      sendError(res, "A record with this value already exists", HTTP_STATUS.CONFLICT);
    }

    if (error.code === "P2025") {
      sendError(res, "Record not found", HTTP_STATUS.NOT_FOUND);
    }
  }

  console.error("API Error:", error);
  sendError(res);
};
