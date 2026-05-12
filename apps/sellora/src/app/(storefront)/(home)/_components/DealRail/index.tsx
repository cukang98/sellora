import Image from "next/image";
import Link from "next/link";
import type { StoreProduct } from "@/lib/catalog";
import { productImage } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

export function DealRail({ products }: { products: StoreProduct[] }) {
  return (
    <div className={styles.rail}>
      {products.map((product) => {
        return (
          <Link href={routes.product(product.id)} className={styles.card} key={`deal-${product.id}`}>
            <div className={styles.media}>
              <Image src={productImage(product)} alt={product.name} fill sizes="(max-width: 760px) 50vw, 200px" />
            </div>
            {product.discountLabel ? <span className={styles.discount}>{product.discountLabel}</span> : null}
            <span className={styles.price}>{formatMoney(product.price)}</span>
            {product.originalPrice ? (
              <span className={styles.original}>{formatMoney(product.originalPrice)}</span>
            ) : null}
            <span className={styles.title}>{product.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
