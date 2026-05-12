import type { RequestHandler } from "express";
import type { CreateOrderPayload, OrderListParams, StatusUpdatePayload } from "@sellora/shared";

import { createOrder, getOrderById, getOrders, updateOrderStatus } from "../services/orders.service.js";
import { prisma } from "../utils/db.js";
import { AuthError, NotFoundError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { getRequiredParam, getStringQueryParam } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export const listOrders: RequestHandler = async (req, res) => {
  const filters: OrderListParams = {
    status: getStringQueryParam(req, "status"),
  };
  const pagination = getPagination(req);
  const authUser = req.authUser;

  if (!authUser) {
    throw new AuthError();
  }

  if (authUser.role === "admin") {
    const orders = await getOrders(filters, pagination);

    sendSuccess(
      res,
      orders.items,
      HTTP_STATUS.OK,
      "success",
      makePageMeta(pagination.pageIndex, pagination.pageSize, orders.totalItem),
    );

    return;
  }

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: authUser.clerkId },
  });

  if (!dbUser) {
    throw new NotFoundError("User");
  }

  const orders = await getOrders({ ...filters, userId: dbUser.id }, pagination);

  sendSuccess(
    res,
    orders.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, orders.totalItem),
  );
};

export const addOrder: RequestHandler = async (req, res) => {
  if (!req.authUser) {
    throw new AuthError();
  }

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: req.authUser.clerkId },
  });

  if (!dbUser) {
    throw new NotFoundError("User");
  }

  const body = req.body as CreateOrderPayload;

  const order = await createOrder({
    userId: dbUser.id,
    total: body.total,
    items: body.items,
  });

  sendSuccess(res, order, HTTP_STATUS.CREATED);
};

export const getOrder: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  const order = await getOrderById(id);

  if (!order) {
    throw new NotFoundError("Order");
  }

  sendSuccess(res, order);
};

export const editOrderStatus: RequestHandler = async (req, res) => {
  const body = req.body as StatusUpdatePayload;
  const id = getRequiredParam(req, "id");
  const order = await updateOrderStatus(id, body.status);

  sendSuccess(res, order);
};
