"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { UserButton, useAuth } from "@clerk/nextjs";
import { ChevronDown, MapPin, Menu, Search, ShoppingCart } from "lucide-react";
import { routes } from "@/lib/routes";
import { useCart } from "@/app/(storefront)/_components/Providers/CartProvider";
import styles from "./index.module.css";

const subnavLinks = [
  { href: routes.products, label: "All" },
  { href: `${routes.products}?category=produce`, label: "Fresh Produce" },
  { href: `${routes.products}?category=home-goods`, label: "Home & Kitchen" },
  { href: `${routes.products}?category=apparel`, label: "Apparel" },
  { href: `${routes.products}?category=pantry`, label: "Pantry" },
  { href: "/#deals", label: "Today's Deals" },
  { href: "/#sellers", label: "Featured Suppliers" },
];

function classNames(...values: Array<string | false | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const cart = useCart();
  const { isSignedIn } = useAuth();
  const [query, setQuery] = useState("");

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    const target = trimmed ? `${routes.products}?q=${encodeURIComponent(trimmed)}` : routes.products;

    router.push(target);
  };

  return (
    <header className={styles.header}>
      <div className={styles.utilityBar}>
        <span>
          Free standard delivery on orders over <strong>$75</strong>
        </span>
        <span aria-hidden>·</span>
        <span>Supplier-direct fulfilment</span>
      </div>

      <div className={styles.row}>
        <Link href={routes.home} className={classNames(styles.brand, styles.focusRing)}>
          sellora
        </Link>

        <button
          type="button"
          className={classNames(styles.delivery, styles.focusRing)}
          aria-label="Choose delivery location"
        >
          <MapPin size={18} />
          <span>
            <span className={styles.deliveryLabel}>Deliver to</span>
            <span className={styles.deliveryPlace}>Kuala Lumpur</span>
          </span>
        </button>

        <form className={styles.search} role="search" onSubmit={submitSearch}>
          <button type="button" className={styles.scope} aria-label="Search category">
            All
            <ChevronDown size={14} style={{ marginLeft: 4 }} />
          </button>
          <input
            className={styles.input}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products, suppliers, categories"
            aria-label="Search Sellora"
          />
          <button type="submit" className={styles.submit} aria-label="Submit search">
            <Search size={18} />
          </button>
        </form>

        <div className={styles.account}>
          {isSignedIn ? (
            <>
              <Link href={routes.account} className={classNames(styles.accountLink, styles.focusRing)}>
                <span>Welcome back</span>
                <span>Account & Orders</span>
              </Link>
              <UserButton appearance={{ elements: { avatarBox: { width: 32, height: 32 } } }} />
            </>
          ) : (
            <Link href={routes.signIn} className={classNames(styles.accountLink, styles.focusRing)}>
              <span>Hello, sign in</span>
              <span>Account & Lists</span>
            </Link>
          )}
        </div>

        <button
          type="button"
          className={classNames(styles.cart, styles.focusRing)}
          onClick={cart.openCart}
          aria-label={`Open cart with ${cart.count} items`}
        >
          <span className={styles.cartIcon}>
            <ShoppingCart size={24} />
            <span className={styles.cartBadge}>{cart.count}</span>
          </span>
          <span className={styles.cartLabel}>Cart</span>
        </button>
      </div>

      <nav className={styles.subnav} aria-label="Department navigation">
        <button type="button" className={styles.all}>
          <Menu size={16} />
          <span>All</span>
        </button>
        {subnavLinks.map((link) => {
          const isActive = pathname === link.href.split("?")[0];

          return (
            <Link
              key={link.href}
              href={link.href}
              className={classNames(styles.subnavLink, isActive && styles.active)}
            >
              {link.label}
            </Link>
          );
        })}
        {!isSignedIn ? (
          <Link href={routes.signUp} className={styles.cta}>
            Sign up & save
          </Link>
        ) : null}
      </nav>
    </header>
  );
}
