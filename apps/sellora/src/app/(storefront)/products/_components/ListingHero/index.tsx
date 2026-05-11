import { Search } from "lucide-react";
import styles from "./index.module.css";

export function ListingHero({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (query: string) => void;
}) {
  return (
    <div className={styles.hero}>
      <div>
        <p className={styles.eyebrow}>Sellora marketplace</p>
        <h1>Shop every department</h1>
        <p>Filter by category, sort by price, and refine to exactly what you need.</p>
      </div>
      <form className={styles.search} role="search" onSubmit={(event) => event.preventDefault()}>
        <Search size={16} className={styles.icon} />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search the catalog"
          aria-label="Search the catalog"
        />
        <button type="submit">Search</button>
      </form>
    </div>
  );
}
