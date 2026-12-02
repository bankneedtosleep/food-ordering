import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { VendorBoard } from "@/components/vendor-board";
import { listOrders } from "@/server/orders";

export const metadata: Metadata = { title: "ฝั่งครัว · ครัวป้าแดง" };

async function Queue() {
  await connection();
  let initial = null;
  try {
    initial = await listOrders({ page: 1, perPage: 100 });
  } catch (error) {
    console.error(error);
  }
  if (!initial) {
    return (
      <p className="alert" role="alert">
        เชื่อมฐานข้อมูลไม่ได้ เปิด MySQL แล้วรีเฟรชหน้านี้
      </p>
    );
  }
  return <VendorBoard initial={initial} />;
}

export default function VendorPage() {
  return (
    <main id="content" className="frame">
      <p className="kicker">แม่ค้า</p>
      <h1 className="pageTitle">คิวครัว</h1>
      <p className="lead">เปลี่ยนสถานะได้ทีละขั้น ย้อนหรือข้ามไม่ได้</p>
      <Suspense fallback={<p className="loading">กำลังโหลดคิว...</p>}>
        <Queue />
      </Suspense>
    </main>
  );
}
