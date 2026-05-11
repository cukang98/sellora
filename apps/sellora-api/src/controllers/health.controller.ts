import type { RequestHandler } from "express";
import { sendSuccess } from "../utils/response.js";

export const getHealth: RequestHandler = (_req, res) => {
  sendSuccess(res, { status: "ok" });
};
