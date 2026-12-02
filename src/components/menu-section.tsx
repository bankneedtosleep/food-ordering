import { connection } from "next/server";
import { MenuBoard } from "@/components/menu-board";
import type { Category, Food } from "@/lib/types";
import { listCategories, listFoods } from "@/server/menu";

export async function MenuSection() {
  await connection();
  let categories: Category[] | null = null;
  let foods: Food[] | null = null;
  try {
    [categories, foods] = await Promise.all([listCategories(), listFoods()]);
  } catch (error) {
    console.error(error);
  }
  if (!categories || !foods) {
    return (
      <p className="alert" role="alert">
        เชื่อมฐานข้อมูลไม่ได้ เปิด MySQL แล้วรีเฟรชหน้านี้
      </p>
    );
  }
  return <MenuBoard categories={categories} foods={foods} />;
}
