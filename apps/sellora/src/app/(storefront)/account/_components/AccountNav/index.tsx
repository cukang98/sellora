"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

const accountLinks = [
  { href: routes.account, label: "Overview" },
  { href: routes.orders, label: "Orders" },
  { href: routes.addresses, label: "Addresses" },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Account navigation">
      {accountLinks.map((item) => (
        <Link className={pathname === item.href ? styles.active : undefined} href={item.href} key={item.href}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
