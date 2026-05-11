import { Router } from "express";
import {
  addOrder,
  editOrderStatus,
  getOrder,
  listOrders,
} from "../controllers/orders.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";
import { requireAuth } from "../middlewares/auth.js";

export const ordersRouter = Router();

ordersRouter.get("/", requireAuth, asyncHandler(listOrders));
ordersRouter.post("/", requireAuth, asyncHandler(addOrder));
ordersRouter.get("/:id", requireAuth, asyncHandler(getOrder));
ordersRouter.patch("/:id", requireAuth, asyncHandler(editOrderStatus));
