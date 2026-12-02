"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { fromSatang } from "@/domain/money";
import { formatBaht, formatCount } from "@/lib/format";
import type { Order } from "@/lib/types";
import { Button, ButtonLink } from "@/components/button";
import { useCart } from "@/components/cart-provider";
import { FoodMark } from "@/components/food-mark";
import styles from "./cart-view.module.css";

function EmptyBasket() {
  return <img className={styles.icon} src="/brand/basket.png" alt="" />;
}

export function CartView() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const { items, setQuantity, remove, clear, totalSatang, rememberOrder, ready } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customerName = nameRef.current?.value.trim() ?? "";
    if (!customerName) {
      setError("กรุณากรอกชื่อสำหรับเรียกรับอาหาร");
      nameRef.current?.focus();
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          items: items.map((item) => ({ foodId: item.foodId, quantity: item.quantity })),
        }),
      });
      const body = (await response.json()) as { data?: Order; error?: { message?: string } };
      if (!response.ok || !body.data) {
        setError(body.error?.message ?? "สั่งอาหารไม่สำเร็จ ลองอีกครั้ง");
        return;
      }
      clear();
      rememberOrder(body.data.orderNo);
      router.push(`/orders/${body.data.orderNo}`);
    } catch {
      setError("เชื่อมต่อไม่ได้ ตรวจเน็ตแล้วลองอีกครั้ง");
    } finally {
      setPending(false);
    }
  }

  if (ready && items.length === 0) {
    return (
      <div className={styles.empty}>
        <EmptyBasket />
        <h1 className={styles.title}>ตะกร้าว่าง</h1>
        <p>ยังไม่มีรายการ เลือกอาหารจากเมนูก่อน</p>
        <ButtonLink href="/">ไปหน้าเมนู</ButtonLink>
      </div>
    );
  }

  return (
    <div className={styles.intro}>
      <p className={styles.kicker}>ตะกร้า</p>
      <h1 className={styles.title}>ตรวจรายการ แล้วใส่ชื่อ</h1>
      {!ready ? (
        <p className="loading">กำลังโหลดตะกร้า...</p>
      ) : (
        <form className={styles.form} onSubmit={submit}>
          <div className={styles.ticket}>
            {items.map((item) => (
              <div key={item.foodId} className={styles.line}>
                <div className={styles.item}>
                  <div className={styles.thumb}>
                    <FoodMark foodKey={item.imageKey} />
                  </div>
                  <div>
                    <p className={styles.name}>{item.name}</p>
                    <p className={styles.unit}>{formatBaht(item.priceBaht)} ต่อจาน</p>
                  </div>
                </div>
                <div className={styles.actions}>
                  <Button tone="quiet" aria-label={`ลด ${item.name}`} onClick={() => setQuantity(item.foodId, item.quantity - 1)}>
                    −
                  </Button>
                  <span className={styles.qty}>{formatCount(item.quantity)}</span>
                  <Button tone="quiet" aria-label={`เพิ่ม ${item.name}`} onClick={() => setQuantity(item.foodId, item.quantity + 1)}>
                    +
                  </Button>
                  <Button tone="ghost" onClick={() => remove(item.foodId)}>
                    ลบ
                  </Button>
                </div>
              </div>
            ))}
            <p className={styles.total}>
              <span>รวม</span>
              <span>{formatBaht(fromSatang(totalSatang))}</span>
            </p>
          </div>
          <div className="field">
            <label htmlFor="customer-name">ชื่อสำหรับเรียกรับอาหาร</label>
            <input
              ref={nameRef}
              id="customer-name"
              name="customerName"
              maxLength={80}
              autoComplete="name"
              placeholder="เช่น แอน"
              disabled={pending}
              aria-invalid={error ? true : undefined}
              onInput={() => {
                if (error) setError(null);
              }}
              aria-describedby={error ? "customer-name-error" : undefined}
            />
            {error ? (
              <p id="customer-name-error" className="alert" role="alert">
                {error}
              </p>
            ) : null}
          </div>
          <Button className={styles.submit} type="submit" disabled={pending}>
            {pending ? "กำลังส่งคำสั่งซื้อ..." : "ยืนยันคำสั่งซื้อ"}
          </Button>
        </form>
      )}
    </div>
  );
}
