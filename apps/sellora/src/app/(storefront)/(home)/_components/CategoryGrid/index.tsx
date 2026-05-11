import Image from "next/image";
import Link from "next/link";
import type { Category } from "@sellora/api-client";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

const defaultCategoryArt =
  "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=300&q=88";

const categoryArt: Record<string, string> = {
  all: defaultCategoryArt,
  produce:
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=88",
  "home-goods":
    "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=300&q=88",
  apparel:
    "https://images.unsplash.com/photo-1498579397066-22750a3cb424?auto=format&fit=crop&w=300&q=88",
  pantry:
    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=88",
};

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className={styles.grid}>
      {categories.slice(0, 8).map((cat) => {
        const art = categoryArt[cat.slug] ?? defaultCategoryArt;

        return (
          <Link href={`${routes.products}?category=${cat.slug}`} className={styles.tile} key={cat.id}>
            <div className={styles.art}>
              <Image src={art} alt="" fill sizes="80px" />
            </div>
            <span className={styles.label}>{cat.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
