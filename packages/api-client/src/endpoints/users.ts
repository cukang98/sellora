// packages/api-client/src/endpoints/users.ts
import type { CreateUserPayload, User, UserListParams } from "@sellora/shared";

import type { HttpClient } from "../client";
import { buildQueryString } from "../utils/api-helper";

export type UsersApi = {
  list(params?: UserListParams): Promise<User[]>;
  create(data: CreateUserPayload): Promise<User>;
};

export function createUsersApi(http: HttpClient): UsersApi {
  return {
    list: (params) => {
      const query = buildQueryString(params);

      return http.get<User[]>(`/users${query}`);
    },
    create: (data) => http.post<User>("/users", data),
  };
}
