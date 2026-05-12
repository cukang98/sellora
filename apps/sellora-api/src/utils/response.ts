import type { Response } from "express";
import type { ApiFailure, ApiSuccess, PageMeta } from "@sellora/shared";

import { config } from "./config.js";
import { HTTP_STATUS, type HttpStatusCode } from "./http-status.js";

export function makeSuccessPayload<T>(
  data: T,
  msg = "success",
  page?: PageMeta,
): ApiSuccess<T> {
  return {
    msg,
    code: 0,
    data,
    ...(page && { page }),
    success: true,
    version: config.apiVersion,
  };
}

export function makeErrorPayload(
  msg = "Something went wrong",
  code: HttpStatusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
): ApiFailure {
  return {
    msg,
    code,
    data: null,
    success: false,
    version: config.apiVersion,
  };
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode: HttpStatusCode = HTTP_STATUS.OK,
  msg = "success",
  page?: PageMeta,
) {
  return res.status(statusCode).json(makeSuccessPayload(data, msg, page));
}

export function sendError(
  res: Response,
  msg = "Something went wrong",
  statusCode: HttpStatusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
) {
  return res.status(statusCode).json(makeErrorPayload(msg, statusCode));
}
