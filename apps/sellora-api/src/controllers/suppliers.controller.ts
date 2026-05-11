import type { RequestHandler } from "express";
import {
  createInvitedSupplier,
  getSupplierById,
  getSuppliers,
  updateSupplierStatus,
} from "../services/suppliers.service.js";
import { NotFoundError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { getRequiredParam } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export const listSuppliers: RequestHandler = async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const pagination = getPagination(req);
  const suppliers = await getSuppliers({ status }, pagination);

  sendSuccess(
    res,
    suppliers.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, suppliers.totalItem),
  );
};

export const inviteSupplier: RequestHandler = async (req, res) => {
  const body = req.body as {
    email: string;
    name?: string;
    companyName: string;
  };

  const supplier = await createInvitedSupplier({
    email: body.email,
    name: body.name,
    companyName: body.companyName,
  });

  sendSuccess(res, supplier, HTTP_STATUS.CREATED);
};

export const getSupplier: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  const supplier = await getSupplierById(id);

  if (!supplier) {
    throw new NotFoundError("Supplier");
  }

  sendSuccess(res, supplier);
};

export const editSupplierStatus: RequestHandler = async (req, res) => {
  const body = req.body as { status: string };
  const id = getRequiredParam(req, "id");
  const supplier = await updateSupplierStatus(id, body.status);

  sendSuccess(res, supplier);
};
