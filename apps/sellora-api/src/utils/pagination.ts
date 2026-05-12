import type { Request } from "express";
import type { PageMeta } from "@sellora/shared";

const DEFAULT_PAGE_INDEX = 1;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export type PaginationWindow = {
  pageIndex: number;
  pageSize: number;
  skip: number;
  take: number;
};

function readPositiveInt(value: unknown, fallback: number) {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
}

export function getPagination(req: Request): PaginationWindow {
  const pageIndex = readPositiveInt(req.query.pageIndex, DEFAULT_PAGE_INDEX);
  const requestedPageSize = readPositiveInt(req.query.pageSize, DEFAULT_PAGE_SIZE);
  const pageSize = Math.min(requestedPageSize, MAX_PAGE_SIZE);
  const skip = (pageIndex - 1) * pageSize;

  return { pageIndex, pageSize, skip, take: pageSize };
}

export function makePageMeta(
  pageIndex: number,
  pageSize: number,
  totalItem: number,
): PageMeta {
  return { pageIndex, pageSize, totalItem };
}
