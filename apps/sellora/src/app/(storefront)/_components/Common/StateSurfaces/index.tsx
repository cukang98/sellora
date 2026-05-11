import { Button } from "antd";
import { AlertCircle, PackageOpen, RefreshCw } from "lucide-react";
import { ProductGrid } from "@/app/(storefront)/_components/Common/ProductGrid";
import styles from "./index.module.css";

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ProductGrid aria-label="Loading products">
      {Array.from({ length: count }).map((_, index) => (
        <div className={styles.skeletonCard} key={index}>
          <div className={styles.skeletonMedia} />
          <div className={`${styles.skeletonLine} ${styles.wide}`} />
          <div className={`${styles.skeletonLine} ${styles.short}`} />
        </div>
      ))}
    </ProductGrid>
  );
}

export function SkeletonBlock() {
  return <div className={styles.skeletonBlock} />;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className={styles.surface}>
      <PackageOpen size={32} strokeWidth={1.6} color="var(--muted)" />
      <h2>{title}</h2>
      <p>{description}</p>
      {actionLabel ? (
        <Button type="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this content. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className={styles.surface}>
      <AlertCircle size={32} strokeWidth={1.6} color="var(--orange)" />
      <h2>{title}</h2>
      <p>{description}</p>
      {onRetry ? (
        <Button icon={<RefreshCw size={16} />} onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
