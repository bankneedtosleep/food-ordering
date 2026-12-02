"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { fromSatang } from "@/domain/money";
import type { Category, Food } from "@/lib/types";
import { formatBaht, formatCount } from "@/lib/format";
import { Button } from "@/components/button";
import { useCart } from "@/components/cart-provider";
import { FoodMark } from "@/components/food-mark";
import styles from "./menu-board.module.css";

export function MenuBoard({ categories, foods }: { categories: Category[]; foods: Food[] }) {
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const { items, add, setQuantity, count, totalSatang, lastOrderNo } = useCart();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const active = bar.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!active) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
    bar.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
  }, [categoryId]);
  const visible = useMemo(
    () => (categoryId === null ? foods : foods.filter((food) => food.categoryId === categoryId)),
    [categoryId, foods],
  );
  const quantityOf = (foodId: number) => items.find((item) => item.foodId === foodId)?.quantity ?? 0;

  return (
    <div className={styles.root}>
      <div ref={barRef} className={styles.categories} role="group" aria-label="หมวดอาหาร">
        <button
          type="button"
          className={categoryId === null ? styles.categoryActive : styles.category}
          aria-pressed={categoryId === null}
          onClick={() => setCategoryId(null)}
        >
          ทั้งหมด
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={categoryId === category.id ? styles.categoryActive : styles.category}
            aria-pressed={categoryId === category.id}
            onClick={() => setCategoryId(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>
      <div>
        {lastOrderNo ? (
          <p className={styles.notice}>
            ออเดอร์ล่าสุด {lastOrderNo} · <Link href={`/orders/${lastOrderNo}`}>ดูสถานะ</Link>
          </p>
        ) : null}
        {visible.length === 0 ? <p className={styles.empty}>ไม่มีอาหารในหมวดนี้</p> : null}
        <div className={styles.dishes} key={categoryId ?? "all"}>
          {visible.map((food) => {
            const quantity = quantityOf(food.id);
            return (
              <article key={food.id} className={styles.dish}>
                <div className={styles.media}>
                  <FoodMark foodKey={food.imageKey} />
                </div>
                <div className={styles.body}>
                  <h2 className={styles.name}>{food.name}</h2>
                  <p className={styles.description}>{food.description}</p>
                </div>
                <div className={styles.meta}>
                  <p className={styles.price}>{formatBaht(food.priceBaht)}</p>
                  <div className={styles.controls}>
                    {quantity === 0 ? (
                      <Button
                        onClick={() =>
                          add({
                            foodId: food.id,
                            name: food.name,
                            priceBaht: food.priceBaht,
                            imageKey: food.imageKey,
                          })
                        }
                      >
                        เพิ่ม
                      </Button>
                    ) : (
                      <div className={styles.stepper}>
                        <Button tone="quiet" aria-label={`ลด ${food.name}`} onClick={() => setQuantity(food.id, quantity - 1)}>
                          −
                        </Button>
                        <span className={styles.qty}>{formatCount(quantity)}</span>
                        <Button tone="quiet" aria-label={`เพิ่ม ${food.name}`} onClick={() => setQuantity(food.id, quantity + 1)}>
                          +
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {count > 0 ? (
          <Link className={styles.dock} href="/cart">
            <span>ตะกร้า {formatCount(count)} รายการ</span>
            <span>{formatBaht(fromSatang(totalSatang))}</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
