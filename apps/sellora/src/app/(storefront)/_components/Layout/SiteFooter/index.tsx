import Link from "next/link";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Get to know us",
    links: [
      { label: "About Sellora", href: "/#atelier" },
      { label: "How it works", href: "/#journal" },
      { label: "Press", href: "/#press" },
      { label: "Careers", href: "/#careers" },
    ],
  },
  {
    title: "Shop with us",
    links: [
      { label: "All products", href: routes.products },
      { label: "Today's deals", href: "/#deals" },
      { label: "Gift cards", href: "/#gift" },
      { label: "New arrivals", href: routes.products },
    ],
  },
  {
    title: "Customer service",
    links: [
      { label: "Your account", href: routes.account },
      { label: "Your orders", href: routes.orders },
      { label: "Shipping rates", href: "/#shipping" },
      { label: "Returns & refunds", href: "/#returns" },
    ],
  },
  {
    title: "Make money with us",
    links: [
      { label: "Sell on Sellora", href: "/#sell" },
      { label: "Become a supplier", href: "/#supplier" },
      { label: "Affiliate program", href: "/#affiliate" },
      { label: "Advertise", href: "/#ads" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer} id="atelier">
      <div className={styles.cta}>
        See personalized recommendations
        <Link href={routes.signIn}>Sign in</Link>
        <span className={styles.newCustomer}>
          New customer?
          <Link href={routes.signUp}>Start here</Link>
        </span>
      </div>

      <Container className={styles.grid}>
        {columns.map((column) => (
          <div className={styles.column} key={column.title}>
            <h4>{column.title}</h4>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>

      <div className={styles.bottom}>
        <span className={styles.brand}>sellora</span>
        <div>© {new Date().getFullYear()} Sellora Marketplace · Conditions of Use · Privacy · Cookies</div>
      </div>
    </footer>
  );
}
