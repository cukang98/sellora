import { Router } from "express";
import {
  addCategory,
  editCategory,
  listCategories,
  removeCategory,
} from "../controllers/categories.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";
import { requireRole } from "../middlewares/auth.js";

export const categoriesRouter = Router();

categoriesRouter.get("/", asyncHandler(listCategories));
categoriesRouter.post("/", requireRole("admin"), asyncHandler(addCategory));
categoriesRouter.patch("/:id", requireRole("admin"), asyncHandler(editCategory));
categoriesRouter.delete(
  "/:id",
  requireRole("admin"),
  asyncHandler(removeCategory),
);
