import { Router } from "express";
import { addUser, listUsers } from "../controllers/users.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";
import { requireRole } from "../middlewares/auth.js";

export const usersRouter = Router();

usersRouter.get("/", requireRole("admin"), asyncHandler(listUsers));
usersRouter.post("/", requireRole("admin"), asyncHandler(addUser));
