import type { CreateUserPayload, User, UserListParams } from "@sellora/api-client";
import { GET, POST, toQueryString } from "../request";

export type UserFilters = UserListParams;

export const usersService = {
  list(filters?: UserFilters) {
    return GET<User[]>(`/users${toQueryString(filters)}`);
  },
  create(data: CreateUserPayload) {
    return POST<User>("/users", data);
  },
};
