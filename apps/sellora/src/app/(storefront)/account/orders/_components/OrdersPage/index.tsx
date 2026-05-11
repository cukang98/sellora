"use client";

import { Button } from "antd";
import { CheckCircle2, Package } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { AccountNav } from "../../../_components/AccountNav";
import { Button as CommonButton } from "@/app/(storefront)/_components/Common/Button";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { EmptyState, ErrorState, SkeletonBlock } from "@/app/(storefront)/_components/Common/StateSurfaces";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { routes } from "@/lib/routes";
import sharedStyles from "../../../_components/AccountPage/index.module.css";
import styles from "./index.module.css";

export function OrdersPage() {
  const ordersQuery = useQuery({
    queryKey: ["account", "orders"],
    queryFn: () => api.orders.list({ pageSize: 12 }),
  });

  return (
    <StorefrontShell>
      <Container className={sharedStyles.shell}>
        <div className={sharedStyles.hero}>
          <div>
            <h1>Your orders</h1>
            <p>Track packages, reorder favorites, and request returns.</p>
          </div>
          <CommonButton href={routes.products}>Buy again</CommonButton>
        </div>

        <AccountNav />

        {ordersQuery.isLoading ? (
          <div className={styles.list}>
            {[0, 1, 2].map((item) => (
              <div className={styles.card} key={item}>
                <SkeletonBlock />
              </div>
            ))}
          </div>
        ) : null}

        {ordersQuery.isError ? (
          <ErrorState
            title="Sign in to see your orders"
            description="The orders API requires an authenticated session. Sign in to view your order history."
            onRetry={() => ordersQuery.refetch()}
          />
        ) : null}

        {ordersQuery.data?.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="Once you place your first order, it'll appear here with tracking details."
            actionLabel="Start shopping"
          />
        ) : null}

        {ordersQuery.data && ordersQuery.data.length > 0 ? (
          <div className={styles.list}>
            {ordersQuery.data.map((order) => (
              <article className={styles.card} key={order.id}>
                <dl className={styles.head}>
                  <div>
                    <dt>Order placed</dt>
                    <dd>{new Date(order.createdAt).toLocaleDateString()}</dd>
                  </div>
                  <div>
                    <dt>Total</dt>
                    <dd>{formatMoney(order.total)}</dd>
                  </div>
                  <div>
                    <dt>Order #</dt>
                    <dd>{order.id.slice(0, 8).toUpperCase()}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>
                      <span className={styles.status}>
                        <CheckCircle2 size={14} /> {order.status}
                      </span>
                    </dd>
                  </div>
                </dl>
                <div className={styles.body}>
                  <p className={styles.shipment}>
                    <Package size={18} color="var(--muted)" /> Arriving in 3-5 days · Track shipment
                  </p>
                  <div className={styles.actions}>
                    <Button size="small">Track package</Button>
                    <Button size="small">Buy again</Button>
                    <Button size="small" type="text">
                      Return or replace items
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </Container>
    </StorefrontShell>
  );
}
