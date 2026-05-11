import type { User } from "@sellora/api-client";
import { GET, POST, toQueryString } from "../request";

export type UserFilters = {
  pageIndex?: number;
  pageSize?: number;
};

export type CreateUserPayload = {
  email: string;
  name?: string;
  role?: string;
  clerkId?: string;
};

export const usersService = {
  list(filters?: UserFilters) {
    return GET<User[]>(`/users${toQueryString(filters)}`);
  },
  create(data: CreateUserPayload) {
    return POST<User>("/users", data);
  },
};
