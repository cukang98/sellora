import { Router } from "express";
import {
  editSupplierProfile,
  editSupplierStatus,
  getSupplier,
  inviteSupplier,
  listSuppliers,
} from "../controllers/suppliers.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";
import { requireRole } from "../middlewares/auth.js";

export const suppliersRouter = Router();

suppliersRouter.get("/", requireRole("admin"), asyncHandler(listSuppliers));
suppliersRouter.post("/", requireRole("admin"), asyncHandler(inviteSupplier));
suppliersRouter.get("/:id", requireRole("admin"), asyncHandler(getSupplier));
suppliersRouter.patch(
  "/:id",
  requireRole("admin"),
  asyncHandler(editSupplierStatus),
);
suppliersRouter.patch(
  "/:id/profile",
  requireRole("admin"),
  asyncHandler(editSupplierProfile),
);
