import { Router } from "express";
import { handleClerkWebhook } from "../controllers/auth.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";

export const authRouter = Router();

authRouter.post("/webhook", asyncHandler(handleClerkWebhook));
