import { HTTP_STATUS, type HttpStatusCode } from "./http-status.js";

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: HttpStatusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class AuthError extends ApiError {
  constructor(
    message = "Unauthorized",
    statusCode: HttpStatusCode = HTTP_STATUS.UNAUTHORIZED,
  ) {
    super(message, statusCode);
    this.name = "AuthError";
  }
}

export class NotFoundError extends ApiError {
  constructor(resource = "Resource") {
    super(`${resource} not found`, HTTP_STATUS.NOT_FOUND);
    this.name = "NotFoundError";
  }
}
