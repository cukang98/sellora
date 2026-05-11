// packages/api-client/src/endpoints/users.ts
import type { Verbs } from "../client";
import type { User } from "../types";

export type UsersApi = {
  list(filters?: { pageIndex?: number; pageSize?: number }): Promise<User[]>;
  create(data: {
    email: string;
    name?: string;
    role?: string;
    clerkId?: string;
  }): Promise<User>;
};

export function createUsersApi(verbs: Verbs): UsersApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.pageIndex) params.set("pageIndex", String(filters.pageIndex));
      if (filters?.pageSize) params.set("pageSize", String(filters.pageSize));
      const qs = params.toString();
      return verbs.get<User[]>(`/users${qs ? `?${qs}` : ""}`);
    },
    create: (data) => verbs.post<User>("/users", data),
  };
}
