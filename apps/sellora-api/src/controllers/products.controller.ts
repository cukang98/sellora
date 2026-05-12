import type { RequestHandler } from "express";
import type { CreateProductPayload, ProductListParams, UpdateProductPayload } from "@sellora/shared";

import {
  createProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "../services/products.service.js";
import { NotFoundError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { getRequiredParam, getStringQueryParam } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export const listProducts: RequestHandler = async (req, res) => {
  const filters: ProductListParams = {
    status: getStringQueryParam(req, "status"),
    categoryId: getStringQueryParam(req, "categoryId"),
    supplierId: getStringQueryParam(req, "supplierId"),
  };
  const pagination = getPagination(req);
  const products = await getProducts(filters, pagination);

  sendSuccess(
    res,
    products.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, products.totalItem),
  );
};

export const addProduct: RequestHandler = async (req, res) => {
  const body = req.body as CreateProductPayload;
  const product = await createProduct(body);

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
  const body = req.body as UpdateProductPayload;
  const product = await updateProduct(id, body);

  sendSuccess(res, product);
};
