import type { ReactNode } from "react";
import { CartDrawer } from "@/app/(storefront)/_components/CartDrawer";
import { SiteFooter } from "@/app/(storefront)/_components/Layout/SiteFooter";
import { SiteHeader } from "@/app/(storefront)/_components/Layout/SiteHeader";
import styles from "./index.module.css";

export function StorefrontShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}
