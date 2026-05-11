"use client";

import { Button } from "antd";
import type { ReactNode } from "react";
import { Mail, MapPin, Package, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { AccountNav } from "../AccountNav";
import { Button as CommonButton } from "@/app/(storefront)/_components/Common/Button";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

export function AccountPage() {
  const { user } = useUser();
  const displayName = user?.fullName ?? user?.firstName ?? "there";

  return (
    <StorefrontShell>
      <Container className={styles.shell}>
        <div className={styles.hero}>
          <div className={styles.avatarRow}>
            <div className={styles.avatar}>{(user?.firstName ?? "S").slice(0, 1)}</div>
            <div>
              <h1>Hello, {displayName}</h1>
              <p>Manage your orders, addresses, and saved details.</p>
            </div>
          </div>
          <CommonButton href={routes.orders}>View orders</CommonButton>
        </div>

        <AccountNav />

        <div className={styles.grid}>
          <AccountCard icon={<UserRound size={20} />} title="Profile" primary={user?.primaryEmailAddress?.emailAddress ?? "No email"} secondary="Update your name, photo, and login details." />
          <AccountCard icon={<Package size={20} />} title="Orders" primary="Track recent orders">
            <Link href={routes.orders}>Track packages</Link>
          </AccountCard>
          <AccountCard icon={<MapPin size={20} />} title="Addresses" primary="Default delivery routes">
            <Button href={routes.addresses} size="small">
              Manage addresses
            </Button>
          </AccountCard>
          <AccountCard icon={<ShieldCheck size={20} />} title="Security" primary="Trusted devices · Two-factor" secondary="Authentication managed via Clerk." />
          <AccountCard icon={<Mail size={20} />} title="Communication" primary="Receipts and delivery notes" secondary="Transactional emails are always on." />
        </div>
      </Container>
    </StorefrontShell>
  );
}

function AccountCard({
  icon,
  title,
  primary,
  secondary,
  children,
}: {
  icon: ReactNode;
  title: string;
  primary: string;
  secondary?: string;
  children?: ReactNode;
}) {
  return (
    <article className={styles.card}>
      <span className={styles.icon}>{icon}</span>
      <h2>{title}</h2>
      <p>{primary}</p>
      {secondary ? <span>{secondary}</span> : null}
      {children}
    </article>
  );
}
