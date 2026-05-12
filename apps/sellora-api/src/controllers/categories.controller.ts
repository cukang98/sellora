import type { RequestHandler } from "express";
import type { CreateCategoryPayload, UpdateCategoryPayload } from "@sellora/shared";

import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../services/categories.service.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { getRequiredParam } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export const listCategories: RequestHandler = async (req, res) => {
  const pagination = getPagination(req);
  const categories = await getCategories(pagination);

  sendSuccess(
    res,
    categories.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, categories.totalItem),
  );
};

export const addCategory: RequestHandler = async (req, res) => {
  const body = req.body as CreateCategoryPayload;
  const category = await createCategory(body);

  sendSuccess(res, category, HTTP_STATUS.CREATED);
};

export const editCategory: RequestHandler = async (req, res) => {
  const body = req.body as UpdateCategoryPayload;
  const id = getRequiredParam(req, "id");
  const category = await updateCategory(id, body);

  sendSuccess(res, category);
};

export const removeCategory: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");

  await deleteCategory(id);

  sendSuccess(res, { id });
};
