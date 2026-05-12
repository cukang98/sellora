"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { CartLine, CartProduct } from "@/lib/cart";
import { cartCount, cartSubtotal } from "@/lib/cart";

type CartContextValue = {
  lines: CartLine[];
  isOpen: boolean;
  count: number;
  subtotal: number;
  appliedVoucher: {
    code: string;
    discount: number;
  } | null;
  addItem: (product: CartProduct, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyVoucher: (code: string, discount: number) => void;
  removeVoucher: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const storageKey = "sellora_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discount: number;
  } | null>(null);

  useEffect(() => {
    const rawCart = window.localStorage.getItem(storageKey);

    if (!rawCart) {
      return;
    }

    try {
      const parsed = JSON.parse(rawCart) as CartLine[];

      if (Array.isArray(parsed)) {
        setLines(parsed);
      }
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(lines));
  }, [lines]);

  const addItem = useCallback((product: CartProduct, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((line) => line.product.id === product.id);

      if (existing) {
        return current.map((line) =>
          line.product.id === product.id
            ? { ...line, quantity: Math.min(line.quantity + quantity, 99) }
            : line,
        );
      }

      return [...current, { product, quantity }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((productId: string) => {
    setLines((current) => current.filter((line) => line.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setLines((current) =>
      current.map((line) =>
        line.product.id === productId
          ? { ...line, quantity: Math.max(1, Math.min(quantity, 99)) }
          : line,
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setLines([]);
    setAppliedVoucher(null);
  }, []);

  const applyVoucher = useCallback((code: string, discount: number) => {
    setAppliedVoucher({ code, discount });
  }, []);

  const removeVoucher = useCallback(() => {
    setAppliedVoucher(null);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      isOpen,
      count: cartCount(lines),
      subtotal: cartSubtotal(lines),
      appliedVoucher,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      applyVoucher,
      removeVoucher,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    }),
    [addItem, appliedVoucher, clearCart, isOpen, lines, removeItem, updateQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
