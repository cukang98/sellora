import type { HTMLAttributes } from "react";
import styles from "./index.module.css";

export function Container({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={[styles.container, className].filter(Boolean).join(" ")} {...props} />;
}
