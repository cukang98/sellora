import Link from "next/link";
import type { ReactNode } from "react";
import { Button, InputNumber } from "antd";
import { Heart, MapPin, ShieldCheck, Truck, Undo2 } from "lucide-react";
import type { StoreProduct } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

export function BuyBox({
  product,
  quantity,
  onQuantityChange,
  onAddToCart,
}: {
  product: StoreProduct;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onAddToCart: () => void;
}) {
  return (
    <aside className={styles.box}>
      <span className={styles.price}>{formatMoney(product.price)}</span>
      <p className={styles.shipping}>
        <strong>FREE</strong> delivery on orders over $75 · <Link href="#shipping">Details</Link>
      </p>
      <p className={styles.shipping}>
        <MapPin size={14} className={styles.locationIcon} />
        Deliver to Kuala Lumpur
      </p>
      <span className={styles.stock}>In Stock</span>

      <div className={styles.quantity}>
        <span>Qty:</span>
        <InputNumber min={1} max={99} value={quantity} onChange={(value) => onQuantityChange(Number(value ?? 1))} />
      </div>

      <Button type="primary" block size="large" onClick={onAddToCart}>
        Add to cart
      </Button>
      <Button
        block
        size="large"
        style={{ background: "var(--orange)", borderColor: "var(--orange-deep)", color: "var(--ink)" }}
        href={routes.checkout}
        onClick={onAddToCart}
      >
        Buy now
      </Button>

      <Feature icon={<Truck size={18} />} text="Ships from Sellora supplier · Fulfilled by Sellora Logistics" />
      <Feature icon={<Undo2 size={18} />} text="30-day returns on most items" />
      <Feature icon={<ShieldCheck size={18} />} text="Secure checkout · Supplier-backed quality" />

      <Button type="text" icon={<Heart size={16} />} style={{ alignSelf: "flex-start", color: "var(--link)" }}>
        Add to wishlist
      </Button>
    </aside>
  );
}

function Feature({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className={styles.feature}>
      {icon}
      <span>{text}</span>
    </div>
  );
}
