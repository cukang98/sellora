import type { PaginationParams } from "./api.types";

export type Product = {
  id: string;
  supplierId: string;
  categoryId: string | null;
  name: string;
  slug: string | null;
  description: string | null;
  price: string; // Prisma Decimal serialized as string.
  status: string;
  images: string[];
  coverImageUrl: string | null;
  deliveryOptions: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  discountType: DiscountType | null;
  discountValue: string | null;
  discountStartsAt: string | null;
  discountEndsAt: string | null;
  createdAt: string;
  updatedAt: string;
  supplier?: { companyName: string };
  category?: { name: string; slug: string } | null;
  categories?: { id: string; name: string; slug: string }[];
};

export type DiscountType = "percentage" | "fixed";

export type ProductListParams = PaginationParams & {
  status?: string;
  categoryId?: string;
  supplierId?: string;
};

export type CreateProductPayload = {
  supplierId: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  categoryId?: string;
  categoryIds?: string[];
  images?: string[];
  coverImageUrl?: string;
  deliveryOptions?: string[];
  seoTitle?: string;
  seoDescription?: string;
  discountType?: DiscountType;
  discountValue?: number;
  discountStartsAt?: string;
  discountEndsAt?: string;
};

export type UpdateProductPayload = Partial<{
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryId: string;
  categoryIds: string[];
  status: string;
  images: string[];
  coverImageUrl: string;
  deliveryOptions: string[];
  seoTitle: string;
  seoDescription: string;
  discountType: DiscountType;
  discountValue: number;
  discountStartsAt: string;
  discountEndsAt: string;
}>;
