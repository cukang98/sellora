import type { PaginationParams } from "./api.types";
import type { Role } from "./roles";

export type User = {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: Role | string;
  createdAt: string;
  updatedAt: string;
};

export type UserListParams = PaginationParams;

export type CreateUserPayload = {
  email: string;
  name?: string;
  role?: Role | string;
  clerkId?: string;
};
