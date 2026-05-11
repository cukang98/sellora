import type { ReactNode } from "react";
import styles from "./index.module.css";

export function CheckoutStep({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.step}>
      <h2>
        <span className={styles.num}>{number}</span> {title}
      </h2>
      {children}
    </section>
  );
}

export function CheckoutStepCopy({ children }: { children: ReactNode }) {
  return <p className={styles.copy}>{children}</p>;
}
