export type PaginationParams = {
  pageIndex?: number;
  pageSize?: number;
};

export type StatusUpdatePayload = {
  status: string;
};

export type PageMeta = {
  pageIndex: number;
  pageSize: number;
  totalItem: number;
};

export type ApiSuccess<T> = {
  msg: string;
  code: 0;
  data: T;
  page?: PageMeta;
  success: true;
  version: string;
};

export type ApiFailure = {
  msg: string;
  code: number;
  data: null;
  success: false;
  version: string;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
