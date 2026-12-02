import { NextResponse } from "next/server";
import { getOrder } from "@/server/orders";
import { jsonError } from "@/server/http";

export async function GET(_request: Request, context: { params: Promise<{ orderNo: string }> }) {
  try {
    const { orderNo } = await context.params;
    const order = await getOrder(orderNo);
    if (!order) {
      return NextResponse.json(
        { error: { code: "not_found", message: "ไม่พบออเดอร์นี้" } },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: order });
  } catch (error) {
    return jsonError(error);
  }
}
