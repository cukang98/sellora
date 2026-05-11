import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import { createUser, getUsers } from "../services/users.service.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { sendSuccess } from "../utils/response.js";

export const listUsers: RequestHandler = async (req, res) => {
  const pagination = getPagination(req);
  const users = await getUsers(pagination);

  sendSuccess(
    res,
    users.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, users.totalItem),
  );
};

export const addUser: RequestHandler = async (req, res) => {
  const body = req.body as {
    clerkId?: string;
    email: string;
    name?: string;
    role?: string;
  };

  const user = await createUser({
    clerkId: body.clerkId ?? `manual_${randomUUID()}`,
    email: body.email,
    name: body.name,
    role: body.role ?? "customer",
  });

  sendSuccess(res, user, HTTP_STATUS.CREATED);
};
