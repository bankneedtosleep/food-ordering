import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { OrderError } from "@/domain/errors";
import { isOrderStatus, type OrderStatus } from "@/domain/order";
import { createOrder, listOrders } from "@/server/orders";
import { jsonError } from "@/server/http";

const createOrderSchema = z.object({
  customerName: z.string().trim().min(1, "กรุณากรอกชื่อ").max(80, "ชื่อยาวเกิน 80 ตัวอักษร"),
  items: z
    .array(
      z.object({
        foodId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, "ยังไม่มีรายการอาหาร")
    .max(30),
});

function readPositive(value: string | null, fallback: number, max: number) {
  if (value === null || value === "") return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > max) return null;
  return number;
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const rawStatus = params.get("status");
    let status: OrderStatus | undefined;
    if (rawStatus) {
      if (!isOrderStatus(rawStatus)) throw new OrderError("invalid", "สถานะไม่ถูกต้อง");
      status = rawStatus;
    }
    const page = readPositive(params.get("page"), 1, 1000);
    const perPage = readPositive(params.get("per_page"), 50, 100);
    if (page === null || perPage === null) throw new OrderError("invalid", "หน้าหรือจำนวนต่อหน้าไม่ถูกต้อง");

    const result = await listOrders({ status, page, perPage });
    const totalPages = Math.max(1, Math.ceil(result.total / result.perPage));
    const queryFor = (targetPage: number) => {
      const query = new URLSearchParams({ page: String(targetPage), per_page: String(result.perPage) });
      if (status) query.set("status", status);
      return `/api/v1/orders?${query}`;
    };
    return NextResponse.json({
      data: result.orders,
      meta: {
        total: result.total,
        page: result.page,
        per_page: result.perPage,
        total_pages: totalPages,
        counts: result.counts,
      },
      links: {
        self: queryFor(result.page),
        next: result.page < totalPages ? queryFor(result.page + 1) : null,
        last: queryFor(totalPages),
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "validation_error",
            message: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
            details: parsed.error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message,
              code: issue.code,
            })),
          },
        },
        { status: 422 },
      );
    }
    const order = await createOrder(parsed.data);
    return NextResponse.json(
      { data: order },
      { status: 201, headers: { Location: `/api/v1/orders/${order.orderNo}` } },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: { code: "invalid_json", message: "ข้อมูลที่ส่งมาอ่านไม่ได้" } },
        { status: 400 },
      );
    }
    return jsonError(error);
  }
}
