import { getAuth } from "@clerk/express";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { Role } from "@sellora/shared";
import { AuthError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";

function getRoleFromClaims(sessionClaims: unknown): Role {
  const claims = sessionClaims as { metadata?: { role?: Role } } | null;

  return claims?.metadata?.role ?? "customer";
}

export const requireAuth: RequestHandler = (req: Request, _res: Response, next: NextFunction) => {
  const auth = getAuth(req);

  if (!auth.isAuthenticated || !auth.userId) {
    next(new AuthError());

    return;
  }

  req.authUser = {
    clerkId: auth.userId,
    role: getRoleFromClaims(auth.sessionClaims),
  };

  next();
};

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, res, next) => {
    requireAuth(req, res, (error?: unknown) => {
      if (error) {
        next(error);

        return;
      }

      if (!req.authUser || !roles.includes(req.authUser.role)) {
        next(new AuthError("Forbidden", HTTP_STATUS.FORBIDDEN));

        return;
      }

      next();
    });
  };
}
