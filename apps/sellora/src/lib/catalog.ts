import type { Category, DiscountType, Product } from "@sellora/api-client";

export type StoreCategory = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  productCount: number;
  parent?: Pick<Category, "id" | "name" | "slug"> | null;
};

export type StoreProduct = {
  id: string;
  name: string;
  slug: string | null;
  description: string;
  price: number;
  originalPrice: number | null;
  discountLabel: string | null;
  discountType: DiscountType | null;
  discountValue: number | null;
  status: string;
  images: string[];
  coverImageUrl: string;
  categories: { id: string; name: string; slug: string }[];
  category?: { id?: string; name: string; slug?: string } | null;
  supplier?: { companyName: string };
  deliveryOptions: string[];
  badges: string[];
};

const placeholderImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='900' viewBox='0 0 900 900'%3E%3Crect width='900' height='900' fill='%23f1e7d7'/%3E%3Cpath d='M260 560l110-130 90 95 72-82 108 117H260z' fill='%23d8c7ae'/%3E%3Ccircle cx='590' cy='315' r='48' fill='%23c9b08a'/%3E%3Ctext x='450' y='690' text-anchor='middle' font-family='Arial' font-size='44' fill='%2366503a'%3ESellora%3C/text%3E%3C/svg%3E";

export function productImage(product: Pick<StoreProduct, "images" | "coverImageUrl">, index = 0) {
  return product.images[index] ?? product.coverImageUrl ?? placeholderImage;
}

export function normalizeCategory(category: Category): StoreCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    parentId: category.parentId,
    parent: category.parent,
    productCount: category._count?.products ?? 0,
  };
}

export function allCategory(): StoreCategory {
  return {
    id: "all",
    name: "All",
    slug: "all",
    parentId: null,
    productCount: 0,
  };
}

export function normalizeProduct(product: Product): StoreProduct {
  const price = readNumber(product.price);
  const discountValue = product.discountValue ? readNumber(product.discountValue) : null;
  const originalPrice = getOriginalPrice(price, product.discountType, discountValue);
  const categories = product.categories?.length
    ? product.categories
    : product.category
      ? [{ id: product.categoryId ?? product.category.slug, ...product.category }]
      : [];
  const category = categories[0] ?? null;
  const coverImageUrl = product.coverImageUrl ?? product.images[0] ?? placeholderImage;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description ?? "",
    price,
    originalPrice,
    discountLabel: getDiscountLabel(product.discountType, discountValue),
    discountType: product.discountType,
    discountValue,
    status: product.status,
    images: product.images.length > 0 ? product.images : [coverImageUrl],
    coverImageUrl,
    category,
    categories,
    supplier: product.supplier,
    deliveryOptions: product.deliveryOptions,
    badges: [
      ...categories.slice(0, 2).map((item) => item.name),
      ...(product.deliveryOptions[0] ? [formatOption(product.deliveryOptions[0])] : []),
    ],
  };
}

export function filterProducts(products: StoreProduct[], categorySlug?: string, query?: string) {
  const normalizedQuery = query?.trim().toLowerCase();

  return products.filter((product) => {
    const categoryMatch =
      !categorySlug ||
      categorySlug === "all" ||
      product.categories.some(
        (category) =>
          category.slug === categorySlug || category.name.toLowerCase() === categorySlug,
      );
    const queryMatch =
      !normalizedQuery ||
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.description.toLowerCase().includes(normalizedQuery) ||
      product.categories.some((category) => category.name.toLowerCase().includes(normalizedQuery));

    return categoryMatch && queryMatch;
  });
}

function readNumber(value: string | number | null | undefined): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function getOriginalPrice(
  price: number,
  discountType: DiscountType | null,
  discountValue: number | null,
) {
  if (!discountType || !discountValue || discountValue <= 0) {
    return null;
  }

  if (discountType === "percentage") {
    return price / (1 - discountValue / 100);
  }

  return price + discountValue;
}

function getDiscountLabel(discountType: DiscountType | null, discountValue: number | null) {
  if (!discountType || !discountValue || discountValue <= 0) {
    return null;
  }

  return discountType === "percentage"
    ? `-${discountValue}%`
    : `-${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(discountValue)}`;
}

function formatOption(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
