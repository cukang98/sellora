import type { ReactNode } from "react";
import type { StoreCategory } from "@/lib/catalog";
import styles from "./index.module.css";

const ratingFilters = [4, 3, 2];
const shippingFilters = ["Free shipping", "Same-day delivery", "Pickup point"];

export function FilterSidebar({
  categories,
  selectedCategory,
  onCategoryChange,
}: {
  categories: StoreCategory[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}) {
  return (
    <aside className={styles.aside} aria-label="Filters">
      <FilterBlock title="Department">
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              type="button"
              className={selectedCategory === cat.slug ? styles.active : undefined}
              onClick={() => onCategoryChange(cat.slug)}
            >
              {cat.name}
            </button>
          </li>
        ))}
      </FilterBlock>

      <FilterBlock title="Customer rating">
        {ratingFilters.map((rating) => (
          <li key={rating}>
            <button type="button">{rating}★ & up</button>
          </li>
        ))}
      </FilterBlock>

      <FilterBlock title="Shipping">
        {shippingFilters.map((label) => (
          <li key={label}>
            <button type="button">{label}</button>
          </li>
        ))}
      </FilterBlock>
    </aside>
  );
}

function FilterBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.block}>
      <h4>{title}</h4>
      <ul className={styles.list}>{children}</ul>
    </div>
  );
}
