import { Select } from "antd";
import styles from "./index.module.css";

const sortOptions = [
  { label: "Featured", value: "featured" },
  { label: "Price: low to high", value: "price-asc" },
  { label: "Price: high to low", value: "price-desc" },
];

export function ListingToolbar({
  count,
  query,
  sort,
  onSortChange,
}: {
  count: number;
  query: string;
  sort: string;
  onSortChange: (sort: string) => void;
}) {
  return (
    <div className={styles.toolbar}>
      <p>
        <strong>{count}</strong> results
        {query ? (
          <>
            {" "}for <strong>“{query}”</strong>
          </>
        ) : null}
      </p>
      <div className={styles.controls}>
        <span>Sort by</span>
        <Select value={sort} onChange={onSortChange} options={sortOptions} style={{ minWidth: 180 }} />
      </div>
    </div>
  );
}
