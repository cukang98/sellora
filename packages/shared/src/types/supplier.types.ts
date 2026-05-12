import type { PaginationParams } from "./api.types";
import type { Product } from "./product.types";

export type Supplier = {
  id: string;
  userId: string;
  companyName: string;
  status: string;
  profileImageUrl: string | null;
  deliveryOptions: string[];
  countryCode: string | null;
  contactNumber: string | null;
  createdAt: string;
  updatedAt: string;
  user?: { name: string | null; email: string };
  _count?: { products: number };
  products?: Product[];
};

export type SupplierListParams = PaginationParams & {
  status?: string;
};

export type InviteSupplierPayload = {
  email: string;
  name?: string;
  companyName: string;
  profileImageUrl?: string;
  deliveryOptions?: string[];
  countryCode?: string;
  contactNumber?: string;
};

export type UpdateSupplierProfilePayload = Partial<{
  companyName: string;
  profileImageUrl: string;
  deliveryOptions: string[];
  countryCode: string;
  contactNumber: string;
}>;
