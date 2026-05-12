"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { ErrorState, SkeletonBlock } from "@/app/(storefront)/_components/Common/StateSurfaces";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { api } from "@/lib/api";
import { normalizeProduct } from "@/lib/catalog";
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

  const productQuery = useQuery({
    queryKey: ["products", params.id],
    queryFn: () => api.products.get(params.id),
  });

  const product = useMemo(() => {
    if (productQuery.data) {
      return normalizeProduct(productQuery.data);
    }

    return null;
  }, [productQuery.data]);

  if (!product && productQuery.isLoading) {
    return (
      <StorefrontShell>
        <Container className={styles.page}>
          <SkeletonBlock />
          <SkeletonBlock />
          <SkeletonBlock />
        </Container>
      </StorefrontShell>
    );
  }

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

  if (!product) {
    return null;
  }

  return (
    <StorefrontShell>
      <Container className={styles.page}>
        <ProductGallery product={product} thumbIndex={thumbIndex} onThumbChange={setThumbIndex} />
        <ProductInfo product={product} />
        <BuyBox
          product={product}
          quantity={quantity}
          onQuantityChange={setQuantity}
          onAddToCart={() => cart.addItem(product, quantity)}
        />
      </Container>
    </StorefrontShell>
  );
}
