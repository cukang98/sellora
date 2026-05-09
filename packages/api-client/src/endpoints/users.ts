// packages/api-client/src/endpoints/users.ts
import type { Verbs } from "../client";
import type { User } from "../types";

export type UsersApi = {
  list(): Promise<User[]>;
};

export function createUsersApi(verbs: Verbs): UsersApi {
  return {
    list: () => verbs.get<User[]>("/users"),
  };
}
