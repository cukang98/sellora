import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import type { CartLine } from "@/lib/cart";
import { productImage } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import styles from "./index.module.css";

export function OrderSummary({
  lines,
  summaryLines,
  total,
}: {
  lines: CartLine[];
  summaryLines: string[][];
  total: number;
}) {
  return (
    <aside className={styles.summary}>
      <h2>Order summary</h2>
      {lines.length === 0 ? (
        <p className={styles.empty}>Your cart is empty.</p>
      ) : (
        <div className={styles.lines}>
          {lines.map((line) => (
            <div className={styles.item} key={line.product.id}>
              <div className={styles.image}>
                <Image src={productImage(line.product)} alt={line.product.name} fill sizes="48px" />
              </div>
              <span className={styles.itemName}>
                {line.product.name}
                <br />
                <span className={styles.quantity}>Qty {line.quantity}</span>
              </span>
              <strong>{formatMoney(line.product.price * line.quantity)}</strong>
            </div>
          ))}
        </div>
      )}

      <div className={`${styles.lines} ${styles.totals}`}>
        {summaryLines.map(([label, value]) => (
          <div className={styles.line} key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className={styles.total}>
        <span>Total</span>
        <strong>{formatMoney(total)}</strong>
      </div>

      <p className={styles.fineprint}>
        <ShieldCheck size={14} className={styles.shield} />
        By placing this order you agree to Sellora&apos;s Conditions of Use. Orders are protected by
        our A-to-Z buyer guarantee.
      </p>
    </aside>
  );
}
