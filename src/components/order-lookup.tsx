"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { STATUS_NOTE } from "@/domain/order";
import type { Order } from "@/lib/types";
import { Button, ButtonLink } from "@/components/button";
import { useCart } from "@/components/cart-provider";
import { StatusRail } from "@/components/status-rail";
import styles from "./order-lookup.module.css";

export function OrderLookup({ heading = true }: { heading?: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const { lastOrderNo } = useCart();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [missing, setMissing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!lastOrderNo) return;
    let cancel = false;
    void (async () => {
      try {
        const response = await fetch(`/api/v1/orders/${lastOrderNo}`, { cache: "no-store" });
        const body = (await response.json()) as { data?: Order };
        if (cancel) return;
        if (!response.ok || !body.data) {
          setOrder(null);
          setMissing(true);
          return;
        }
        setOrder(body.data);
        setMissing(false);
        setLoadError(null);
      } catch {
        if (!cancel) setLoadError("เชื่อมต่อไม่ได้ ตรวจเน็ตแล้วลองอีกครั้ง");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [lastOrderNo]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const orderNo = value.trim();
    if (!/^005-\d{4,}$/.test(orderNo)) {
      setError("กรุณากรอกหมายเลขในรูปแบบ 005-0001");
      inputRef.current?.focus();
      return;
    }
    router.push(`/orders/${orderNo}`);
  }

  const note = missing
    ? `ไม่พบออเดอร์ ${lastOrderNo} กรอกหมายเลขใหม่ด้านล่าง`
    : loadError
      ? loadError
      : order
        ? "ออเดอร์ล่าสุดอยู่ด้านล่าง หรือใส่หมายเลขอื่น"
        : heading
          ? "ใส่หมายเลขที่ได้ตอนสั่ง เช่น 005-0001"
          : null;

  return (
    <div className={styles.root}>
      {heading ? (
        <div>
          <p className="kicker">ลูกค้า</p>
          <h1 className="pageTitle">ตามออเดอร์ของตัวเอง</h1>
        </div>
      ) : null}
      {note ? (
        <p className={missing || loadError ? "alert" : styles.hint} role={missing || loadError ? "alert" : undefined}>
          {note}
        </p>
      ) : null}
      {order ? (
        <section className={styles.saved} aria-live="polite">
          <div className={styles.head}>
            <p className={styles.kicker}>ออเดอร์ล่าสุดในเครื่องนี้</p>
            <p className={styles.number}>{order.orderNo}</p>
          </div>
          <p className={styles.name}>{order.customerName}</p>
          <p className={order.status === "ready" ? styles.noteReady : styles.note}>{STATUS_NOTE[order.status]}</p>
          <StatusRail status={order.status} />
          <ButtonLink href={`/orders/${order.orderNo}`} tone="quiet">
            ดูรายการอาหาร
          </ButtonLink>
        </section>
      ) : null}
      <form className={styles.form} onSubmit={submit}>
        <div className="field">
          <label htmlFor="order-no">หมายเลขออเดอร์</label>
          <input
            id="order-no"
            ref={inputRef}
            name="orderNo"
            value={value}
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="005-0001"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "order-no-error" : undefined}
            onChange={(event) => setValue(event.target.value)}
          />
          {error ? (
            <p id="order-no-error" className="alert" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <Button type="submit">ดูสถานะ</Button>
      </form>
    </div>
  );
}
