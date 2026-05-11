import Link from "next/link";
import { Star } from "lucide-react";
import type { StoreProduct } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { ratingFor } from "@/lib/rating";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

export function ProductInfo({ product }: { product: StoreProduct }) {
  const rating = ratingFor(product.id);
  const filled = Math.round(rating.rating);
  const compareAt = product.price * 1.2;
  const discount = Math.round(((compareAt - product.price) / compareAt) * 100);

  return (
    <div className={styles.info}>
      <p className={styles.crumbs}>
        <Link href={routes.products}>All departments</Link>
        {product.category ? (
          <>
            {" › "}
            <Link href={`${routes.products}?category=${product.category.slug}`}>{product.category.name}</Link>
          </>
        ) : null}
      </p>
      <h1>{product.name}</h1>
      {product.supplier ? (
        <Link href="#supplier" className={styles.supplier}>
          Sold by {product.supplier.companyName}
        </Link>
      ) : null}

      <div className={styles.rating}>
        <span className={styles.stars} aria-hidden>
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star key={idx} size={16} fill={idx < filled ? "var(--orange)" : "transparent"} strokeWidth={1.4} />
          ))}
        </span>
        <span>{rating.rating.toFixed(1)}</span>
        <span>·</span>
        <Link href="#reviews">{rating.count.toLocaleString()} ratings</Link>
      </div>

      <div className={styles.divider} />

      <div className={styles.priceBlock}>
        <div className={styles.discountRow}>
          <span className={styles.discount}>-{discount}%</span>
          <span className={styles.strike}>{formatMoney(compareAt)}</span>
        </div>
        <div className={styles.priceMain}>
          <span className={styles.currency}>$</span>
          {product.price.toFixed(2)}
        </div>
        <p className={styles.memberPrice}>Member price · Inclusive of taxes</p>
      </div>

      <ul className={styles.bullets}>
        {product.description.split(".").filter(Boolean).slice(0, 4).map((line, idx) => (
          <li key={idx}>{line.trim()}.</li>
        ))}
      </ul>

      <div className={styles.tagRow}>
        {product.badges.map((badge) => (
          <span className={styles.tag} key={badge}>
            {badge}
          </span>
        ))}
      </div>
    </div>
  );
}
