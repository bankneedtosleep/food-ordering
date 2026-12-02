import { ORDER_STATUSES, STATUS_LABEL, type OrderStatus } from "@/domain/order";
import styles from "./status-rail.module.css";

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
            <span className={styles.marker}>{index + 1}</span>
            <span className={styles.label}>{STATUS_LABEL[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
