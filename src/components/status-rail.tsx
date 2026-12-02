import type { ReactNode } from "react";
import { ORDER_STATUSES, STATUS_LABEL, type OrderStatus } from "@/domain/order";
import styles from "./status-rail.module.css";

const ICON: Record<OrderStatus, ReactNode> = {
  pending: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 8.5V12l2.4 1.6" />
    </svg>
  ),
  preparing: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path className={styles.smoke} d="M7.2 7.2c.9-1.5.2-2.5-.8-3.4" />
      <path className={styles.smokeDelay} d="M11.2 6c.8-1.7 0-2.8-.8-3.8" />
      <path className={styles.smokeLate} d="M15.2 7c.9-1.4.2-2.4-.7-3.2" />
      <path d="M2.2 13h12.2" />
      <path d="M4 13c.6 4.2 2.4 6.2 5.1 6.2s4.5-2 5.1-6.2" />
      <path d="M14.4 13.3H21.6" />
    </svg>
  ),
  ready: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 16.5h10l-1.1-2a5 5 0 0 1-.9-2.9V10a3 3 0 0 0-6 0v1.6a5 5 0 0 1-.9 2.9l-1.1 2Z" />
      <path d="M10 16.5a2 2 0 0 0 4 0" />
    </svg>
  ),
  completed: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 12.5 10.2 16.2 17.8 8.2" />
    </svg>
  ),
};

export function StatusRail({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STATUSES.indexOf(status);
  return (
    <ol className={styles.root} aria-label="สถานะออเดอร์">
      {ORDER_STATUSES.map((step, index) => {
        const state = index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
        return (
          <li
            key={step}
            className={`${styles.step} ${styles[state]}`}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className={styles.marker}>{ICON[step]}</span>
            <span className={styles.label}>{STATUS_LABEL[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
