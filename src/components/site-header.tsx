"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { formatCount } from "@/lib/format";
import { useCart } from "@/components/cart-provider";
import styles from "./site-header.module.css";

export function SiteHeader() {
  const pathname = usePathname();
  const { count } = useCart();
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const shown = live ? count : 0;

  return (
    <header className={styles.root}>
      <div className={styles.bar}>
        <Link href="/" className={styles.brand}>
          <span className={styles.seal} aria-hidden="true">
            <img src="/brand/seal.jpg" alt="" />
          </span>
          <span>
            <span className={styles.shop}>ครัวป้าแดง</span>
            <span className={styles.tag}>เรียกชื่อรับของ</span>
          </span>
        </Link>
        <nav className={styles.nav} aria-label="หลัก">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
            เมนู
          </Link>
          <Link href="/cart" aria-current={pathname === "/cart" ? "page" : undefined}>
            ตะกร้า
            {shown > 0 ? <span className={styles.badge}>{formatCount(shown)}</span> : null}
          </Link>
          <Link href="/orders" aria-current={pathname.startsWith("/orders") ? "page" : undefined}>
            ตามออเดอร์
          </Link>
        </nav>
      </div>
      <div className={styles.cloth} aria-hidden="true" />
    </header>
  );
}
