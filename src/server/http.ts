import { NextResponse } from "next/server";
import { OrderError } from "@/domain/errors";

export function jsonError(error: unknown) {
  if (error instanceof OrderError) {
    const status = error.code === "not_found" ? 404 : error.code === "conflict" ? 409 : 422;
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status });
  }
  console.error(error);
  return NextResponse.json(
    { error: { code: "internal_error", message: "ระบบขัดข้อง ลองอีกครั้ง" } },
    { status: 500 },
  );
}
