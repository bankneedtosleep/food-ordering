import { NextResponse } from "next/server";
import { listCategories } from "@/server/menu";
import { jsonError } from "@/server/http";

export async function GET() {
  try {
    return NextResponse.json({ data: await listCategories() });
  } catch (error) {
    return jsonError(error);
  }
}
