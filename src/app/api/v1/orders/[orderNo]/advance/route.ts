import { NextResponse } from "next/server";
import { advanceOrder } from "@/server/orders";
import { jsonError } from "@/server/http";

export async function POST(_request: Request, context: { params: Promise<{ orderNo: string }> }) {
  try {
    const { orderNo } = await context.params;
    const order = await advanceOrder(orderNo);
    return NextResponse.json({ data: order });
  } catch (error) {
    return jsonError(error);
  }
}
