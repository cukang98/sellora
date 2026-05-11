// packages/api-client/src/types.ts

export type User = {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
};

export type Supplier = {
  id: string;
  userId: string;
  companyName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  user?: { name: string | null; email: string };
  _count?: { products: number };
  products?: Product[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
};

export type Product = {
  id: string;
  supplierId: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  price: string; // Prisma Decimal serialized as string
  status: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
  supplier?: { companyName: string };
  category?: { name: string; slug: string } | null;
};

export type OrderItem = {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: string;
  product?: {
    name: string;
    images: string[];
    supplier?: { companyName: string };
  };
};

export type Order = {
  id: string;
  userId: string;
  status: string;
  total: string;
  createdAt: string;
  updatedAt: string;
  user?: { name: string | null; email: string };
  items?: OrderItem[];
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
