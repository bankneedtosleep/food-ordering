import type { RowDataPacket } from "mysql2";
import { fromSatang, toSatang } from "@/domain/money";
import type { Category, Food } from "@/lib/types";
import { getPool } from "@/server/db";

function money(value: unknown): string {
  return fromSatang(toSatang(String(value)));
}

export async function listCategories(): Promise<Category[]> {
  const [rows] = await getPool().query<RowDataPacket[]>(
    "SELECT id, name FROM category_005_tb ORDER BY sort_order ASC, id ASC",
  );
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name) }));
}

export async function listFoods(categoryId?: number): Promise<Food[]> {
  const params: number[] = [];
  let categorySql = "";
  if (categoryId !== undefined) {
    categorySql = "AND f.category_id = ?";
    params.push(categoryId);
  }
  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT f.id, f.category_id, c.name AS category_name, f.name, f.description, f.price_baht, f.image_key
     FROM food_005_tb f
     JOIN category_005_tb c ON c.id = f.category_id
     WHERE f.is_available = 1 ${categorySql}
     ORDER BY c.sort_order ASC, f.sort_order ASC, f.id ASC`,
    params,
  );
  return rows.map((row) => ({
    id: Number(row.id),
    categoryId: Number(row.category_id),
    categoryName: String(row.category_name),
    name: String(row.name),
    description: String(row.description),
    priceBaht: money(row.price_baht),
    imageKey: String(row.image_key),
  }));
}
