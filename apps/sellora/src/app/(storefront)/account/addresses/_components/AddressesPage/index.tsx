"use client";

import { Button, Form, Input } from "antd";
import { Home, Plus } from "lucide-react";
import { AccountNav } from "../../../_components/AccountNav";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import sharedStyles from "../../../_components/AccountPage/index.module.css";
import styles from "./index.module.css";

export function AddressesPage() {
  return (
    <StorefrontShell>
      <Container className={sharedStyles.shell}>
        <div className={sharedStyles.hero}>
          <div>
            <h1>Your addresses</h1>
            <p>Save delivery addresses for faster checkout.</p>
          </div>
        </div>

        <AccountNav />

        <div className={styles.addressGrid}>
          <article className={sharedStyles.card}>
            <span className={sharedStyles.icon}>
              <Home size={20} />
            </span>
            <h2>Default address</h2>
            <p>12 Market Lane, Unit 4B</p>
            <span>Kuala Lumpur · 50450</span>
            <div className={styles.actions}>
              <Button size="small">Edit</Button>
              <Button size="small" type="text" danger>
                Remove
              </Button>
            </div>
          </article>

          <article className={sharedStyles.card}>
            <h2>Add a new address</h2>
            <Form layout="vertical">
              <Form.Item label="Full name">
                <Input size="large" placeholder="Recipient name" />
              </Form.Item>
              <Form.Item label="Street address">
                <Input size="large" placeholder="Street address" />
              </Form.Item>
              <Form.Item label="City">
                <Input size="large" placeholder="City" />
              </Form.Item>
              <Form.Item label="Postal code">
                <Input size="large" placeholder="50450" />
              </Form.Item>
              <Button type="primary" icon={<Plus size={16} />}>
                Save address
              </Button>
            </Form>
          </article>
        </div>
      </Container>
    </StorefrontShell>
  );
}
