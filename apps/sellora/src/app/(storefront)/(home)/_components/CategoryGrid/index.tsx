import Image from "next/image";
import Link from "next/link";
import type { StoreCategory, StoreProduct } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

export function CategoryGrid({
  categories,
  products = [],
}: {
  categories: StoreCategory[];
  products?: StoreProduct[];
}) {
  return (
    <div className={styles.grid}>
      {categories.slice(0, 8).map((cat) => {
        const art = products.find((product) =>
          product.categories.some((category) => category.slug === cat.slug),
        )?.coverImageUrl;

        return (
          <Link href={`${routes.products}?category=${cat.slug}`} className={styles.tile} key={cat.id}>
            <div className={styles.art}>
              {art ? <Image src={art} alt="" fill sizes="80px" /> : <span>{cat.name[0]}</span>}
            </div>
            <span className={styles.label}>{cat.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
