import type { Metadata } from "next";
import { Chonburi, IBM_Plex_Sans_Thai } from "next/font/google";
import { Suspense } from "react";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const ui = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ui",
  display: "swap",
});

const display = Chonburi({
  subsets: ["thai", "latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ครัวป้าแดง",
  description: "สั่งอาหารตามสั่ง รับหมายเลขออเดอร์ แล้วตามสถานะของตัวเอง",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${ui.variable} ${display.variable}`}>
      <body>
        <a className="skip" href="#content">
          ข้ามไปเนื้อหา
        </a>
        <CartProvider>
          <Suspense fallback={<div className="headerSpace" />}>
            <SiteHeader />
          </Suspense>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
