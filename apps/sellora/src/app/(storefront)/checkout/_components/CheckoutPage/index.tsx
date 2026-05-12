"use client";

import { useMemo, useState } from "react";
import { Button, Form, Input, Radio, Result, message } from "antd";
import { useMutation } from "@tanstack/react-query";
import { useUser } from "@clerk/nextjs";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { StorefrontShell } from "@/app/(storefront)/_components/Layout/StorefrontShell";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { routes } from "@/lib/routes";
import { useCart } from "@/app/(storefront)/_components/Providers/CartProvider";
import { CheckoutBanner } from "../CheckoutBanner";
import { CheckoutStep, CheckoutStepCopy } from "../CheckoutStep";
import { OrderSummary } from "../OrderSummary";
import { VoucherInput } from "../VoucherInput";
import styles from "./index.module.css";

type CheckoutForm = {
  email: string;
  name: string;
  address: string;
  city: string;
  delivery: "standard" | "courier";
};

export function CheckoutPage() {
  const cart = useCart();
  const { user } = useUser();
  const [submitted, setSubmitted] = useState(false);
  const [form] = Form.useForm<CheckoutForm>();
  const [messageApi, contextHolder] = message.useMessage();
  const delivery = Form.useWatch("delivery", form) ?? "standard";

  const deliveryPrice = delivery === "courier" ? 16 : cart.subtotal > 75 ? 0 : 8;
  const discount = cart.appliedVoucher?.discount ?? 0;
  const total = cart.subtotal + deliveryPrice - discount;

  const orderMutation = useMutation({
    mutationFn: () =>
      api.orders.create({
        total,
        items: cart.lines.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
          price: line.product.price,
        })),
      }),
    onSuccess: () => {
      cart.clearCart();
      setSubmitted(true);
    },
    onError: (error: unknown) => {
      const errorMessage =
        error && typeof error === "object" && "message" in error
          ? String((error as { message?: unknown }).message)
          : "Couldn't place the order. Please try again.";

      messageApi.error(errorMessage);
    },
  });

  const summaryLines = useMemo(
    () => [
      ["Items subtotal", formatMoney(cart.subtotal)],
      ...(discount > 0 ? [["Voucher discount", `-${formatMoney(discount)}`] : []),
      ["Shipping", deliveryPrice === 0 ? "FREE" : formatMoney(deliveryPrice)],
      ["Estimated tax", formatMoney(0)],
    ],
    [cart.subtotal, deliveryPrice, discount],
  );

  if (submitted) {
    return (
      <StorefrontShell>
        <Container className={styles.success}>
          <Result
            status="success"
            title="Order placed"
            subTitle="Your order is confirmed. We've cleared the cart and a receipt is on the way."
            extra={[
              <Button type="primary" href={routes.products} key="shop">
                Keep shopping
              </Button>,
              <Button href={routes.orders} key="orders">
                View orders
              </Button>,
            ]}
          />
        </Container>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      {contextHolder}
      <Container className={styles.shell}>
        <div>
          <CheckoutBanner email={user?.primaryEmailAddress?.emailAddress} />

          <Form
            form={form}
            layout="vertical"
            initialValues={{
              delivery: "standard",
              email: user?.primaryEmailAddress?.emailAddress,
              name: user?.fullName ?? "",
            }}
            onFinish={() => orderMutation.mutate()}
          >
            <CheckoutStep number={1} title="Contact & delivery">
              <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Enter a valid email." }]}>
                <Input size="large" placeholder="you@example.com" />
              </Form.Item>
              <Form.Item name="name" label="Full name" rules={[{ required: true }]}>
                <Input size="large" placeholder="Alex Morgan" />
              </Form.Item>
              <Form.Item name="address" label="Street address" rules={[{ required: true }]}>
                <Input size="large" placeholder="12 Market Lane, Unit 4B" />
              </Form.Item>
              <Form.Item name="city" label="City" rules={[{ required: true }]}>
                <Input size="large" placeholder="Kuala Lumpur" />
              </Form.Item>
            </CheckoutStep>

            <CheckoutStep number={2} title="Delivery method">
              <Form.Item name="delivery">
                <Radio.Group className={styles.deliveryOptions}>
                  <Radio.Button value="standard">Standard (3-5 days) · FREE over $75</Radio.Button>
                  <Radio.Button value="courier">Priority courier (1-2 days) · $16</Radio.Button>
                </Radio.Group>
              </Form.Item>
            </CheckoutStep>

            <CheckoutStep number={3} title="Voucher">
              <CheckoutStepCopy>Apply a promotional code to get a discount.</CheckoutStepCopy>
              <VoucherInput />
            </CheckoutStep>

            <CheckoutStep number={4} title="Payment">
              <CheckoutStepCopy>
                Payment integration is wired separately. For now, confirm the order to place it against the API.
              </CheckoutStepCopy>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                className={styles.submit}
                loading={orderMutation.isPending}
                disabled={cart.lines.length === 0}
              >
                Place order — {formatMoney(total)}
              </Button>
            </CheckoutStep>
          </Form>
        </div>

        <OrderSummary lines={cart.lines} summaryLines={summaryLines} total={total} />
      </Container>
    </StorefrontShell>
  );
}
