import { Suspense } from "react";
import { MenuSection } from "@/components/menu-section";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main id="content" className={`frame ${styles.home}`}>
      <h1 className={`pageTitle ${styles.title}`}>เมนูวันนี้</h1>
      <p className={styles.lead}>เลือกจาน กดเพิ่ม แล้วบอกชื่อตอนยืนยัน</p>
      <Suspense fallback={<p className="loading">กำลังโหลดเมนู...</p>}>
        <MenuSection />
      </Suspense>
    </main>
  );
}
