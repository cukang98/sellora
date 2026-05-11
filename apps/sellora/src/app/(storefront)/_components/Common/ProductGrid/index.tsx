import type { HTMLAttributes } from "react";
import styles from "./index.module.css";

export function ProductGrid({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={[styles.grid, className].filter(Boolean).join(" ")} {...props} />;
}
