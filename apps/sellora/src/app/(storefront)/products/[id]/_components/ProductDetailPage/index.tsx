"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { ErrorState } from "@/app/(storefront)/_components/Common/StateSurfaces";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { api } from "@/lib/api";
import { editorialProducts, normalizeProduct } from "@/lib/catalog";
import { useCart } from "@/app/(storefront)/_components/Providers/CartProvider";
import { BuyBox } from "../BuyBox";
import { ProductGallery } from "../ProductGallery";
import { ProductInfo } from "../ProductInfo";
import styles from "./index.module.css";

export function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const [thumbIndex, setThumbIndex] = useState(0);
  const cart = useCart();
  const fallbackProduct = editorialProducts.find((product) => product.id === params.id);

  const productQuery = useQuery({
    queryKey: ["products", params.id],
    queryFn: () => api.products.get(params.id),
    enabled: !fallbackProduct,
  });

  const product = useMemo(() => {
    if (fallbackProduct) {
      return fallbackProduct;
    }

    if (productQuery.data) {
      return normalizeProduct(productQuery.data, 2);
    }

    return null;
  }, [fallbackProduct, productQuery.data]);

  if (!product && productQuery.isError) {
    return (
      <StorefrontShell>
        <Container className={styles.error}>
          <ErrorState
            title="Product unavailable"
            description="This product could not be opened from the catalog right now."
            onRetry={() => productQuery.refetch()}
          />
        </Container>
      </StorefrontShell>
    );
  }

  const activeProduct = product ?? editorialProducts[0]!;

  return (
    <StorefrontShell>
      <Container className={styles.page}>
        <ProductGallery product={activeProduct} thumbIndex={thumbIndex} onThumbChange={setThumbIndex} />
        <ProductInfo product={activeProduct} />
        <BuyBox
          product={activeProduct}
          quantity={quantity}
          onQuantityChange={setQuantity}
          onAddToCart={() => cart.addItem(activeProduct, quantity)}
        />
      </Container>
    </StorefrontShell>
  );
}
