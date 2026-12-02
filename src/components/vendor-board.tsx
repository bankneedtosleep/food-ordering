"use client";

import { useEffect, useState } from "react";
import { ADVANCE_LABEL, ORDER_STATUSES, STATUS_LABEL, type OrderStatus } from "@/domain/order";
import { formatBaht, formatCount, formatTime, formatWait } from "@/lib/format";
import type { Order, OrderCounts, OrderList } from "@/lib/types";
import { Button } from "@/components/button";
import styles from "./vendor-board.module.css";

type Payload = {
  orders: Order[];
  counts: OrderCounts;
  total: number;
};

const FILTERS: { id: "" | OrderStatus; label: string }[] = [
  { id: "", label: "ทั้งหมด" },
  ...ORDER_STATUSES.map((status) => ({ id: status, label: STATUS_LABEL[status] })),
];

const COLUMNS: Exclude<OrderStatus, "completed">[] = ["pending", "preparing", "ready"];

function byOldest(a: Order, b: Order) {
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
}

function isFresh(order: Order, now: number | null) {
  if (now === null || order.status === "completed") return false;
  return now - new Date(order.createdAt).getTime() < 3 * 60 * 1000;
}

function OrderCard({
  order,
  now,
  busy,
  heading: Heading,
  onAdvance,
}: {
  order: Order;
  now: number | null;
  busy: string | null;
  heading: "h2" | "h3";
  onAdvance: (orderNo: string) => void;
}) {
  const fresh = isFresh(order, now);
  return (
    <article className={`${styles.order} ${styles[order.status]} ${fresh ? styles.fresh : ""}`}>
      <div>
        <Heading className={styles.orderNo}>
          {order.orderNo}
          {fresh ? <span className={styles.mark}>ใหม่</span> : null}
        </Heading>
        <p className={styles.customer}>{order.customerName}</p>
        <p className={styles.meta}>
          <time dateTime={order.createdAt}>{formatTime(order.createdAt)}</time>
          {now !== null ? ` · ${formatWait(order.createdAt, now)}` : null}
          {` · ${STATUS_LABEL[order.status]}`}
        </p>
        <ul className={styles.items}>
          {order.items.map((item) => (
            <li key={`${order.orderNo}-${item.foodName}`}>
              {item.foodName} × {formatCount(item.quantity)}
            </li>
          ))}
        </ul>
        <p className={styles.total}>รวม {formatBaht(order.totalBaht)}</p>
      </div>
      {order.status === "completed" ? (
        <p className={styles.handed}>ส่งมอบแล้ว</p>
      ) : (
        <Button className={styles.advance} disabled={busy === order.orderNo} onClick={() => onAdvance(order.orderNo)}>
          {busy === order.orderNo ? "กำลังบันทึก..." : ADVANCE_LABEL[order.status]}
        </Button>
      )}
    </article>
  );
}

export function VendorBoard({ initial }: { initial: OrderList }) {
  const [status, setStatus] = useState<"" | OrderStatus>("");
  const [data, setData] = useState<Payload>(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);

  async function load(nextStatus: "" | OrderStatus) {
    const query = new URLSearchParams({ page: "1", per_page: "100" });
    if (nextStatus) query.set("status", nextStatus);
    const response = await fetch(`/api/v1/orders?${query}`, { cache: "no-store" });
    const body = (await response.json()) as { data?: Order[]; meta?: { counts: OrderCounts; total: number }; error?: { message?: string } };
    if (!response.ok || !body.data || !body.meta) {
      setError(body.error?.message ?? "โหลดคิวไม่สำเร็จ");
      return;
    }
    setData({ orders: body.data, counts: body.meta.counts, total: body.meta.total });
    setError(null);
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      void load(status).catch(() => setError("เชื่อมต่อไม่ได้ คิวจะโหลดใหม่อีกครั้ง"));
    }, 5000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => window.clearInterval(timer);
  }, []);

  async function choose(nextStatus: "" | OrderStatus) {
    setStatus(nextStatus);
    try {
      await load(nextStatus);
    } catch {
      setError("เชื่อมต่อไม่ได้ ลองอีกครั้ง");
    }
  }

  async function advance(orderNo: string) {
    setBusy(orderNo);
    setError(null);
    try {
      const response = await fetch(`/api/v1/orders/${orderNo}/advance`, { method: "POST" });
      const body = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) setError(body.error?.message ?? "เปลี่ยนสถานะไม่สำเร็จ");
      await load(status);
    } catch {
      setError("เชื่อมต่อไม่ได้ ลองอีกครั้ง");
    } finally {
      setBusy(null);
    }
  }

  const allCount = ORDER_STATUSES.reduce((sum, item) => sum + data.counts[item], 0);
  const orders = [...data.orders].sort(byOldest);
  const active = orders.filter((order) => order.status !== "completed");
  const done = orders.filter((order) => order.status === "completed");
  const grouped = {
    pending: active.filter((order) => order.status === "pending"),
    preparing: active.filter((order) => order.status === "preparing"),
    ready: active.filter((order) => order.status === "ready"),
  };

  return (
    <section>
      <div className={styles.filters} role="group" aria-label="กรองตามสถานะ">
        {FILTERS.map((filter) => {
          const count = filter.id === "" ? allCount : data.counts[filter.id];
          const pressed = status === filter.id;
          return (
            <button
              key={filter.label}
              type="button"
              className={pressed ? styles.filterActive : styles.filter}
              aria-pressed={pressed}
              onClick={() => void choose(filter.id)}
            >
              {filter.label} {formatCount(count)}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {status !== "" ? (
        orders.length === 0 ? (
          <p className={styles.empty}>ไม่มีออเดอร์ในสถานะนี้</p>
        ) : (
          <div className={styles.list}>
            {orders.map((order) => (
              <OrderCard key={order.orderNo} order={order} now={now} busy={busy} heading="h2" onAdvance={(orderNo) => void advance(orderNo)} />
            ))}
          </div>
        )
      ) : active.length === 0 && done.length === 0 ? (
        <p className={styles.empty}>ยังไม่มีออเดอร์ เมื่อลูกค้าสั่ง รายการจะมาที่นี่</p>
      ) : (
        <>
          {active.length > 0 ? (
            <>
              <div className={styles.stack}>
                {active.map((order) => (
                  <OrderCard key={order.orderNo} order={order} now={now} busy={busy} heading="h2" onAdvance={(orderNo) => void advance(orderNo)} />
                ))}
              </div>
              <div className={styles.columns}>
                {COLUMNS.map((column) => (
                  <section key={column} className={styles.column}>
                    <h2 className={styles.columnTitle}>
                      {STATUS_LABEL[column]} {formatCount(grouped[column].length)}
                    </h2>
                    {grouped[column].length === 0 ? (
                      <p className={styles.empty}>ไม่มีคิว</p>
                    ) : (
                      grouped[column].map((order) => (
                        <OrderCard
                          key={order.orderNo}
                          order={order}
                          now={now}
                          busy={busy}
                          heading="h3"
                          onAdvance={(orderNo) => void advance(orderNo)}
                        />
                      ))
                    )}
                  </section>
                ))}
              </div>
            </>
          ) : null}
          {done.length > 0 ? (
            <details className={styles.done}>
              <summary>รับแล้ว {formatCount(done.length)}</summary>
              <div className={styles.list}>
                {done.map((order) => (
                  <OrderCard key={order.orderNo} order={order} now={now} busy={busy} heading="h2" onAdvance={(orderNo) => void advance(orderNo)} />
                ))}
              </div>
            </details>
          ) : null}
        </>
      )}
    </section>
  );
}
