import type { Category, Product } from "@sellora/api-client";

export type StoreProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  status: string;
  images: string[];
  category?: { id?: string; name: string; slug?: string } | null;
  supplier?: { companyName: string };
  badges: string[];
  tone: "mineral" | "rose" | "clay" | "sage";
};

const productImages = [
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=88",
  "https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=1200&q=88",
  "https://images.unsplash.com/photo-1498579397066-22750a3cb424?auto=format&fit=crop&w=1200&q=88",
  "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=88",
  "https://images.unsplash.com/photo-1516594798947-e65505dbb29d?auto=format&fit=crop&w=1200&q=88",
  "https://images.unsplash.com/photo-1506368083636-6defb67639a7?auto=format&fit=crop&w=1200&q=88",
  "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=88",
  "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1200&q=88",
];

export const editorialProducts: StoreProduct[] = [
  {
    id: "editorial-olive-oil",
    name: "Cold-Pressed Olive Oil",
    description: "Peppery, luminous finishing oil from small regional groves.",
    price: 24,
    status: "published",
    images: [productImages[7]!],
    category: { name: "Pantry", slug: "pantry" },
    supplier: { companyName: "Sellora Atelier" },
    badges: ["New harvest", "Glass bottle"],
    tone: "mineral",
  },
  {
    id: "editorial-ceramic",
    name: "Handmade Ceramic Mug",
    description: "Low-glaze stoneware with a quiet silhouette and warm hand feel.",
    price: 22,
    status: "published",
    images: ["https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=88"],
    category: { name: "Home Goods", slug: "home-goods" },
    supplier: { companyName: "Sellora Atelier" },
    badges: ["Small batch", "Hand-thrown"],
    tone: "clay",
  },
  {
    id: "editorial-berries",
    name: "Seasonal Berry Mix",
    description: "Peak-season berries packed for breakfast rituals and desserts.",
    price: 13,
    status: "published",
    images: [productImages[4]!],
    category: { name: "Produce", slug: "produce" },
    supplier: { companyName: "Fresh Farms Co." },
    badges: ["Seasonal", "Local route"],
    tone: "rose",
  },
];

export const fallbackCategories: Category[] = [
  {
    id: "all",
    name: "All",
    slug: "all",
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "produce",
    name: "Produce",
    slug: "produce",
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "home-goods",
    name: "Home Goods",
    slug: "home-goods",
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "apparel",
    name: "Apparel",
    slug: "apparel",
    createdAt: "",
    updatedAt: "",
  },
];

export function productImage(product: Pick<StoreProduct, "images" | "id">, index = 0) {
  if (product.images[index]) {
    return product.images[index]!;
  }

  const hash = [...product.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);

  return productImages[hash % productImages.length]!;
}

export function normalizeProduct(product: Product, index = 0): StoreProduct {
  const price = Number(product.price);
  const category = product.category
    ? {
        id: product.categoryId ?? undefined,
        name: product.category.name,
        slug: product.category.slug,
      }
    : null;

  return {
    id: product.id,
    name: product.name,
    description:
      product.description ??
      "A considered Sellora selection sourced for everyday rituals, refined materials, and lasting use.",
    price: Number.isFinite(price) ? price : 0,
    status: product.status,
    images: product.images.length > 0 ? product.images : [productImages[index % productImages.length]!],
    category,
    supplier: product.supplier,
    badges: [
      category?.name ?? "Sellora edit",
      product.supplier?.companyName ?? "Curated supplier",
    ],
    tone: (["mineral", "rose", "clay", "sage"] as const)[index % 4] ?? "mineral",
  };
}

export function filterProducts(products: StoreProduct[], categorySlug?: string, query?: string) {
  const normalizedQuery = query?.trim().toLowerCase();

  return products.filter((product) => {
    const categoryMatch =
      !categorySlug ||
      categorySlug === "all" ||
      product.category?.slug === categorySlug ||
      product.category?.name.toLowerCase() === categorySlug;
    const queryMatch =
      !normalizedQuery ||
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.description.toLowerCase().includes(normalizedQuery) ||
      product.badges.some((badge) => badge.toLowerCase().includes(normalizedQuery));

    return categoryMatch && queryMatch;
  });
}
