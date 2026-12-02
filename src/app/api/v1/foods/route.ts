import { NextRequest, NextResponse } from "next/server";
import { OrderError } from "@/domain/errors";
import { listFoods } from "@/server/menu";
import { jsonError } from "@/server/http";

export async function GET(request: NextRequest) {
  try {
    const rawCategory = request.nextUrl.searchParams.get("categoryId");
    let categoryId: number | undefined;
    if (rawCategory !== null && rawCategory !== "") {
      categoryId = Number(rawCategory);
      if (!Number.isInteger(categoryId) || categoryId < 1) {
        throw new OrderError("invalid", "หมวดหมู่ไม่ถูกต้อง");
      }
    }
    return NextResponse.json({ data: await listFoods(categoryId) });
  } catch (error) {
    return jsonError(error);
  }
}
