import type { RequestHandler } from "express";
import type { InviteSupplierPayload, StatusUpdatePayload, SupplierListParams } from "@sellora/shared";

import {
  createInvitedSupplier,
  getSupplierById,
  getSuppliers,
  updateSupplierProfile,
  updateSupplierStatus,
} from "../services/suppliers.service.js";
import { NotFoundError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { getRequiredParam, getStringQueryParam } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export const listSuppliers: RequestHandler = async (req, res) => {
  const filters: SupplierListParams = {
    status: getStringQueryParam(req, "status"),
  };
  const pagination = getPagination(req);
  const suppliers = await getSuppliers(filters, pagination);

  sendSuccess(
    res,
    suppliers.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, suppliers.totalItem),
  );
};

export const inviteSupplier: RequestHandler = async (req, res) => {
  const body = req.body as InviteSupplierPayload;

  const supplier = await createInvitedSupplier(body);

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
  const body = req.body as StatusUpdatePayload;
  const id = getRequiredParam(req, "id");
  const supplier = await updateSupplierStatus(id, body.status);

  sendSuccess(res, supplier);
};

export const editSupplierProfile: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  const supplier = await updateSupplierProfile(id, req.body);

  sendSuccess(res, supplier);
};
