import { Router } from "express";
import {
  addVoucher,
  applyVoucher,
  editVoucher,
  getVoucher,
  listVouchers,
  removeVoucher,
} from "../controllers/vouchers.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";
import { requireAuth } from "../middlewares/auth.js";

export const vouchersRouter = Router();

vouchersRouter.get("/", asyncHandler(listVouchers));
vouchersRouter.post("/", requireAuth, asyncHandler(addVoucher));
vouchersRouter.get("/:id", asyncHandler(getVoucher));
vouchersRouter.patch("/:id", requireAuth, asyncHandler(editVoucher));
vouchersRouter.delete("/:id", requireAuth, asyncHandler(removeVoucher));
vouchersRouter.post("/validate", asyncHandler(applyVoucher));