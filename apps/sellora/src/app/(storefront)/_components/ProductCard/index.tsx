"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { StoreProduct } from "@/lib/catalog";
import { productImage } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { ratingFor } from "@/lib/rating";
import { routes } from "@/lib/routes";
import { useCart } from "@/app/(storefront)/_components/Providers/CartProvider";
import styles from "./index.module.css";

export function ProductCard({
  product,
  priority = false,
}: {
  product: StoreProduct;
  priority?: boolean;
}) {
  const cart = useCart();
  const { rating, count } = ratingFor(product.id);
  const filled = Math.round(rating);
  const showBadge = product.discountLabel ?? product.badges[0];

  return (
    <article className={styles.card}>
      <Link className={styles.media} href={routes.product(product.id)}>
        <Image
          src={productImage(product)}
          alt={product.name}
          fill
          sizes="(max-width: 760px) 50vw, (max-width: 1280px) 25vw, 20vw"
          priority={priority}
        />
        {showBadge ? <span className={styles.badge}>{showBadge}</span> : null}
      </Link>

      <div className={styles.body}>
        <Link href={routes.product(product.id)} className={styles.title}>
          {product.name}
        </Link>

        <div className={styles.rating}>
          <span className={styles.stars} aria-hidden>
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                size={13}
                fill={idx < filled ? "var(--orange)" : "transparent"}
                strokeWidth={1.4}
              />
            ))}
          </span>
          <span className={styles.ratingCount}>{count.toLocaleString()}</span>
        </div>

        <div className={styles.price}>
          <strong>{formatMoney(product.price)}</strong>
          {product.originalPrice ? <small>{formatMoney(product.originalPrice)}</small> : null}
        </div>

        <p className={styles.shipping}>
          {product.deliveryOptions[0] ? (
            <strong>{product.deliveryOptions[0].replaceAll("-", " ")}</strong>
          ) : (
            <strong>Supplier delivery</strong>
          )}
        </p>

        <button
          type="button"
          className={styles.cta}
          onClick={() => cart.addItem(product)}
          aria-label={`Add ${product.name} to cart`}
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}
