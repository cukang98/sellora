import type { RequestHandler } from "express";
import type {
  CreateVoucherPayload,
  UpdateVoucherPayload,
  VoucherListParams,
} from "@sellora/shared";

import {
  createVoucher,
  deleteVoucher,
  getVoucherById,
  getVouchers,
  updateVoucher,
  validateVoucher,
} from "../services/vouchers.service.js";
import { NotFoundError } from "../utils/errors.js";
import { HTTP_STATUS } from "../utils/http-status.js";
import { getPagination, makePageMeta } from "../utils/pagination.js";
import { getRequiredParam, getStringQueryParam } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export const listVouchers: RequestHandler = async (req, res) => {
  const isActiveParam = getStringQueryParam(req, "isActive");
  const filters: VoucherListParams = {
    ...(isActiveParam && { isActive: isActiveParam === "true" }),
    discountType: getStringQueryParam(req, "discountType") as
      | "percentage"
      | "fixed"
      | undefined,
  };
  const pagination = getPagination(req);
  const vouchers = await getVouchers(filters, pagination);

  sendSuccess(
    res,
    vouchers.items,
    HTTP_STATUS.OK,
    "success",
    makePageMeta(pagination.pageIndex, pagination.pageSize, vouchers.totalItem),
  );
};

export const addVoucher: RequestHandler = async (req, res) => {
  const body = req.body as CreateVoucherPayload;
  const voucher = await createVoucher(body);

  sendSuccess(res, voucher, HTTP_STATUS.CREATED);
};

export const getVoucher: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  const voucher = await getVoucherById(id);

  if (!voucher) {
    throw new NotFoundError("Voucher");
  }

  sendSuccess(res, voucher);
};

export const editVoucher: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  const body = req.body as UpdateVoucherPayload;
  const voucher = await updateVoucher(id, body);

  sendSuccess(res, voucher);
};

export const removeVoucher: RequestHandler = async (req, res) => {
  const id = getRequiredParam(req, "id");
  await deleteVoucher(id);

  sendSuccess(res, null, HTTP_STATUS.NO_CONTENT);
};

export const applyVoucher: RequestHandler = async (req, res) => {
  const { code, purchaseAmount } = req.body as {
    code: string;
    purchaseAmount: number;
  };

  const result = await validateVoucher(code, purchaseAmount);

  sendSuccess(res, result);
};