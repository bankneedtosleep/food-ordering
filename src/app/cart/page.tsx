import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "ตะกร้า · ครัวป้าแดง" };

export default function CartPage() {
  return (
    <main id="content" className="frame">
      <CartView />
    </main>
  );
}
