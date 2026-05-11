import type { ReactNode } from "react";
import styles from "./index.module.css";

export const authClerkElements = {
  rootBox: styles.clerkRoot,
};

export function AuthShell({ children, copy }: { children: ReactNode; copy: string }) {
  return (
    <div className={styles.shell}>
      <div className={styles.frame}>
        <div className={styles.brand}>
          <span className={styles.mark}>sellora</span>
          <p>{copy}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
