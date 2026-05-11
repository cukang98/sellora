import type { RequestHandler } from "express";
import {
  createProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "../services/products.service.js";
import { NotFoundError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { getRequiredParam } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export const listProducts: RequestHandler = async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId : undefined;
  const supplierId = typeof req.query.supplierId === "string" ? req.query.supplierId : undefined;
  const pagination = getPagination(req);
  const products = await getProducts({ status, categoryId, supplierId }, pagination);

  sendSuccess(
    res,
    products.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, products.totalItem),
  );
};

export const addProduct: RequestHandler = async (req, res) => {
  const product = await createProduct(req.body);

  sendSuccess(res, product, HTTP_STATUS.CREATED);
};

export const getProduct: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  const product = await getProductById(id);

  if (!product) {
    throw new NotFoundError("Product");
  }

  sendSuccess(res, product);
};

export const editProduct: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  const product = await updateProduct(id, req.body);

  sendSuccess(res, product);
};
