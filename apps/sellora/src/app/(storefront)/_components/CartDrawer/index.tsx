"use client";

import Image from "next/image";
import Link from "next/link";
import { Button, Drawer, InputNumber } from "antd";
import { ShoppingCart, Trash2, Truck } from "lucide-react";
import { productImage } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { routes } from "@/lib/routes";
import { useCart } from "@/app/(storefront)/_components/Providers/CartProvider";
import styles from "./index.module.css";

export function CartDrawer() {
  const cart = useCart();
  const delivery = cart.subtotal > 75 || cart.subtotal === 0 ? 0 : 8;
  const total = cart.subtotal + delivery;
  const freeShippingGap = Math.max(0, 75 - cart.subtotal);

  return (
    <Drawer
      title={
        <span className={styles.title}>
          <ShoppingCart size={20} /> Your cart ({cart.count})
        </span>
      }
      placement="right"
      size={440}
      open={cart.isOpen}
      onClose={cart.closeCart}
    >
      {cart.lines.length === 0 ? (
        <div className={styles.empty}>
          <ShoppingCart size={42} strokeWidth={1.5} />
          <h3>Your cart is empty</h3>
          <p>Add items to your cart to see them here.</p>
          <Button type="primary" href={routes.products} onClick={cart.closeCart}>
            Start shopping
          </Button>
        </div>
      ) : (
        <div className={styles.content}>
          {freeShippingGap > 0 ? (
            <div className={styles.banner}>
              Add <strong>{formatMoney(freeShippingGap)}</strong> more for <strong>FREE shipping</strong>
            </div>
          ) : (
            <div className={styles.banner}>
              <Truck size={14} className={styles.truck} />
              You've unlocked <strong>FREE shipping</strong>
            </div>
          )}

          <div className={styles.lines}>
            {cart.lines.map((line) => (
              <div className={styles.line} key={line.product.id}>
                <div className={styles.image}>
                  <Image src={productImage(line.product)} alt={line.product.name} fill sizes="96px" />
                </div>
                <div className={styles.main}>
                  <Link href={routes.product(line.product.id)} onClick={cart.closeCart}>
                    {line.product.name}
                  </Link>
                  <span className={styles.price}>{formatMoney(line.product.price)}</span>
                  <span className={styles.meta}>In stock · Eligible for free shipping</span>
                  <div className={styles.controls}>
                    <InputNumber
                      min={1}
                      max={99}
                      value={line.quantity}
                      onChange={(value) => cart.updateQuantity(line.product.id, Number(value ?? 1))}
                    />
                    <Button
                      type="text"
                      aria-label={`Remove ${line.product.name}`}
                      icon={<Trash2 size={16} />}
                      onClick={() => cart.removeItem(line.product.id)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.summary}>
            <div className={styles.summaryRow}>
              <span>Subtotal ({cart.count} items)</span>
              <strong>{formatMoney(cart.subtotal)}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping</span>
              <strong>{delivery === 0 ? "FREE" : formatMoney(delivery)}</strong>
            </div>
            <div className={styles.total}>
              <span>Total</span>
              <strong>{formatMoney(total)}</strong>
            </div>
            <div className={styles.ctaStack}>
              <Button type="primary" block size="large" href={routes.checkout} onClick={cart.closeCart}>
                Proceed to checkout
              </Button>
              <Button block size="large" onClick={cart.closeCart}>
                Continue shopping
              </Button>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
