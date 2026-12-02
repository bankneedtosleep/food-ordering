"use client";

import { useEffect, useState } from "react";
import { STATUS_NOTE } from "@/domain/order";
import { formatBaht, formatCount, formatTime } from "@/lib/format";
import type { Order } from "@/lib/types";
import { ButtonLink } from "@/components/button";
import { StatusRail } from "@/components/status-rail";
import styles from "./order-tracker.module.css";

export function OrderTracker({ initial }: { initial: Order }) {
  const [order, setOrder] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (order.status === "completed") return;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/v1/orders/${order.orderNo}`, { cache: "no-store" });
        const body = (await response.json()) as { data?: Order; error?: { message?: string } };
        if (!response.ok || !body.data) {
          setError(body.error?.message ?? "โหลดสถานะไม่สำเร็จ");
          return;
        }
        setOrder(body.data);
        setError(null);
      } catch {
        setError("เชื่อมต่อไม่ได้ สถานะจะโหลดใหม่อีกครั้ง");
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [order.orderNo, order.status]);

  return (
    <article>
      <div className={styles.stub}>
        <div className={styles.head}>
          <p className={styles.kicker}>หมายเลขออเดอร์</p>
          <h1 className={styles.number}>{order.orderNo}</h1>
        </div>
        <p className={styles.name}>{order.customerName}</p>
        <p className={styles.when}>
          สั่งเมื่อ <time dateTime={order.createdAt}>{formatTime(order.createdAt)}</time>
        </p>
      </div>
      <p className={order.status === "ready" ? styles.noteReady : styles.note} role="status" aria-live="polite">
        {STATUS_NOTE[order.status]}
      </p>
      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.rail}>
        <StatusRail status={order.status} />
      </div>
      <div className={styles.lines}>
        {order.items.map((item) => (
          <p key={`${item.foodName}-${item.unitPriceBaht}`} className={styles.line}>
            <span>
              {item.foodName} × {formatCount(item.quantity)}
            </span>
            <span>{formatBaht(item.lineTotalBaht)}</span>
          </p>
        ))}
        <p className={styles.total}>
          <span>รวม</span>
          <span>{formatBaht(order.totalBaht)}</span>
        </p>
      </div>
      <div className={styles.links}>
        <ButtonLink href="/orders" tone="quiet">
          ดูหมายเลขอื่น
        </ButtonLink>
        <ButtonLink href="/" tone="quiet">
          สั่งเพิ่ม
        </ButtonLink>
      </div>
    </article>
  );
}
