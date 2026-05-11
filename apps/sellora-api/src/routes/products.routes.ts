import { Router } from "express";
import {
  addProduct,
  editProduct,
  getProduct,
  listProducts,
} from "../controllers/products.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";
import { requireAuth } from "../middlewares/auth.js";

export const productsRouter = Router();

productsRouter.get("/", asyncHandler(listProducts));
productsRouter.post("/", requireAuth, asyncHandler(addProduct));
productsRouter.get("/:id", asyncHandler(getProduct));
productsRouter.patch("/:id", requireAuth, asyncHandler(editProduct));
