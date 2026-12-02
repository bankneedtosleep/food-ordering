import type { Metadata } from "next";
import { OrderLookup } from "@/components/order-lookup";

export const metadata: Metadata = { title: "ตามออเดอร์ · ครัวป้าแดง" };

export default function OrdersPage() {
  return (
    <main id="content" className="frame">
      <OrderLookup />
    </main>
  );
}
