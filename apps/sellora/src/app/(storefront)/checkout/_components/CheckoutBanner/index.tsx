import { LockKeyhole } from "lucide-react";
import styles from "./index.module.css";

export function CheckoutBanner({ email }: { email?: string | null }) {
  return (
    <div className={styles.banner}>
      <div>
        <h1>Secure checkout</h1>
        <p>{email ? `Signed in as ${email}` : "Review your order and confirm payment"}</p>
      </div>
      <span className={styles.secure}>
        <LockKeyhole size={16} /> 256-bit encryption
      </span>
    </div>
  );
}
