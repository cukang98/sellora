/// <reference types="@clerk/express/env" />

import type { Role } from "@sellora/shared";

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        clerkId: string;
        role: Role;
      };
    }
  }
}

export {};
