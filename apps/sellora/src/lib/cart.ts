import type { StoreProduct } from "@/lib/catalog";

export type CartProduct = Pick<
  StoreProduct,
  "id" | "name" | "price" | "images" | "coverImageUrl" | "category" | "supplier"
>;

export type CartLine = {
  product: CartProduct;
  quantity: number;
};

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}
