import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./index.module.css";

export function SectionBlock({
  id,
  title,
  action,
  children,
}: {
  id?: string;
  title: string;
  action?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section className={styles.block} id={id}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        {action ? <Link href={action.href}>{action.label}</Link> : null}
      </div>
      {children}
    </section>
  );
}
