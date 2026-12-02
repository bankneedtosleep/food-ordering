import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { OrderLookup } from "@/components/order-lookup";
import { OrderTracker } from "@/components/order-tracker";
import { getOrder } from "@/server/orders";

export const metadata: Metadata = { title: "สถานะออเดอร์ · ครัวป้าแดง" };

async function OrderSection({ params }: { params: Promise<{ orderNo: string }> }) {
  await connection();
  const { orderNo } = await params;
  let order = null;
  let failed = false;
  try {
    order = await getOrder(orderNo);
  } catch (error) {
    console.error(error);
    failed = true;
  }
  if (failed) {
    return (
      <p className="alert" role="alert">
        เชื่อมฐานข้อมูลไม่ได้ เปิด MySQL แล้วรีเฟรชหน้านี้
      </p>
    );
  }
  if (!order) {
    return (
      <>
        <h1 className="pageTitle">ไม่พบออเดอร์ {orderNo}</h1>
        <p className="lead">
          หมายเลขนี้ไม่มีในระบบ เปิดหน้าที่ขึ้นหลังกดยืนยันคำสั่งซื้อ แล้วเทียบตัวเลข เช่น 005-0001 จากนั้นกรอกใหม่ด้านล่าง หรือกลับไปสั่งจากเมนู
        </p>
        <p className="lead">
          <ButtonLink href="/" tone="quiet">
            ไปหน้าเมนู
          </ButtonLink>
        </p>
        <OrderLookup heading={false} />
      </>
    );
  }
  return <OrderTracker initial={order} />;
}

export default function OrderPage({ params }: { params: Promise<{ orderNo: string }> }) {
  return (
    <main id="content" className="frame">
      <Suspense fallback={<p className="loading">กำลังโหลดออเดอร์...</p>}>
        <OrderSection params={params} />
      </Suspense>
    </main>
  );
}
