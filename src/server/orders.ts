import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { OrderError } from "@/domain/errors";
import { fromSatang, toSatang } from "@/domain/money";
import { isOrderStatus, nextStatus, ORDER_STATUSES, type OrderStatus } from "@/domain/order";
import type { Order, OrderCounts, OrderList } from "@/lib/types";
import { getPool } from "@/server/db";

type OrderRow = RowDataPacket & {
  order_no: string;
  customer_name: string;
  status: string;
  total_baht: string;
  created_at: Date;
  food_name: string | null;
  quantity: number | null;
  unit_price_baht: string | null;
  line_total_baht: string | null;
};

function emptyCounts(): OrderCounts {
  return { pending: 0, preparing: 0, ready: 0, completed: 0 };
}

function groupOrders(rows: OrderRow[]): Order[] {
  const orders = new Map<string, Order>();
  for (const row of rows) {
    const status = String(row.status);
    if (!isOrderStatus(status)) continue;
    const existing = orders.get(row.order_no);
    const order: Order = existing ?? {
      orderNo: row.order_no,
      customerName: row.customer_name,
      status,
      totalBaht: fromSatang(toSatang(String(row.total_baht))),
      createdAt: new Date(row.created_at).toISOString(),
      items: [],
    };
    if (!existing) orders.set(row.order_no, order);
    if (row.food_name) {
      order.items.push({
        foodName: row.food_name,
        quantity: Number(row.quantity),
        unitPriceBaht: fromSatang(toSatang(String(row.unit_price_baht))),
        lineTotalBaht: fromSatang(toSatang(String(row.line_total_baht))),
      });
    }
  }
  return [...orders.values()];
}

async function selectOrders(orderNos: string[], connection?: PoolConnection): Promise<Order[]> {
  if (orderNos.length === 0) return [];
  const executor = connection ?? getPool();
  const placeholders = orderNos.map(() => "?").join(", ");
  const [rows] = await executor.query<OrderRow[]>(
    `SELECT o.order_no, o.customer_name, o.status, o.total_baht, o.created_at,
            i.food_name, i.quantity, i.unit_price_baht, i.line_total_baht
     FROM order_005_tb o
     LEFT JOIN order_item_005_tb i ON i.order_id = o.id
     WHERE o.order_no IN (${placeholders})
     ORDER BY i.id ASC`,
    orderNos,
  );
  const byNumber = new Map(groupOrders(rows).map((order) => [order.orderNo, order]));
  return orderNos.flatMap((orderNo) => {
    const order = byNumber.get(orderNo);
    return order ? [order] : [];
  });
}

export async function getOrder(orderNo: string): Promise<Order | null> {
  const [order] = await selectOrders([orderNo]);
  return order ?? null;
}

export async function listOrders(options: {
  status?: OrderStatus;
  page: number;
  perPage: number;
}): Promise<OrderList> {
  const pool = getPool();
  const [countRows] = await pool.query<RowDataPacket[]>(
    "SELECT status, COUNT(*) AS total FROM order_005_tb GROUP BY status",
  );
  const counts = emptyCounts();
  for (const row of countRows) {
    const status = String(row.status);
    if (isOrderStatus(status)) counts[status] = Number(row.total);
  }
  const total = options.status
    ? counts[options.status]
    : ORDER_STATUSES.reduce((sum, status) => sum + counts[status], 0);
  const offset = (options.page - 1) * options.perPage;
  const where = options.status ? "WHERE status = ?" : "";
  const params = options.status ? [options.status, options.perPage, offset] : [options.perPage, offset];
  const [idRows] = await pool.query<RowDataPacket[]>(
    `SELECT order_no
     FROM order_005_tb
     ${where}
     ORDER BY FIELD(status, 'pending', 'preparing', 'ready', 'completed'), created_at ASC
     LIMIT ? OFFSET ?`,
    params,
  );
  const orders = await selectOrders(idRows.map((row) => String(row.order_no)));
  return { orders, counts, total, page: options.page, perPage: options.perPage };
}

export async function createOrder(input: {
  customerName: string;
  items: { foodId: number; quantity: number }[];
}): Promise<Order> {
  const quantities = new Map<number, number>();
  for (const item of input.items) {
    quantities.set(item.foodId, (quantities.get(item.foodId) ?? 0) + item.quantity);
  }
  for (const quantity of quantities.values()) {
    if (quantity > 20) throw new OrderError("invalid", "สั่งได้ไม่เกิน 20 จานต่อรายการ");
  }

  const foodIds = [...quantities.keys()];
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const [foods] = await connection.query<RowDataPacket[]>(
      `SELECT id, name, price_baht
       FROM food_005_tb
       WHERE id IN (${foodIds.map(() => "?").join(", ")}) AND is_available = 1
       FOR UPDATE`,
      foodIds,
    );
    if (foods.length !== foodIds.length) {
      throw new OrderError("invalid", "มีรายการที่สั่งไม่ได้แล้ว กลับไปเลือกเมนูใหม่");
    }

    const foodById = new Map(foods.map((food) => [Number(food.id), food]));
    let totalSatang = 0;
    const lines = foodIds.map((foodId) => {
      const food = foodById.get(foodId);
      if (!food) throw new OrderError("invalid", "มีรายการที่สั่งไม่ได้แล้ว กลับไปเลือกเมนูใหม่");
      const unitSatang = toSatang(String(food.price_baht));
      const quantity = quantities.get(foodId) ?? 0;
      const lineSatang = unitSatang * quantity;
      totalSatang += lineSatang;
      return {
        foodId,
        name: String(food.name),
        quantity,
        unitSatang,
        lineSatang,
      };
    });

    const [inserted] = await connection.query<ResultSetHeader>(
      `INSERT INTO order_005_tb (order_no, customer_name, status, total_baht)
       VALUES (?, ?, 'pending', ?)`,
      [`tmp-${crypto.randomUUID().replaceAll("-", "")}`, input.customerName, fromSatang(totalSatang)],
    );
    const orderNo = `005-${String(inserted.insertId).padStart(4, "0")}`;
    await connection.query("UPDATE order_005_tb SET order_no = ? WHERE id = ?", [orderNo, inserted.insertId]);

    for (const line of lines) {
      await connection.query(
        `INSERT INTO order_item_005_tb
           (order_id, food_id, food_name, unit_price_baht, quantity, line_total_baht)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          inserted.insertId,
          line.foodId,
          line.name,
          fromSatang(line.unitSatang),
          line.quantity,
          fromSatang(line.lineSatang),
        ],
      );
    }

    const [order] = await selectOrders([orderNo], connection);
    if (!order) throw new OrderError("invalid", "บันทึกคำสั่งซื้อไม่สำเร็จ");
    await connection.commit();
    return order;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function advanceOrder(orderNo: string): Promise<Order> {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query<RowDataPacket[]>(
      "SELECT status FROM order_005_tb WHERE order_no = ? FOR UPDATE",
      [orderNo],
    );
    const current = rows[0] ? String(rows[0].status) : "";
    if (!isOrderStatus(current)) throw new OrderError("not_found", "ไม่พบออเดอร์นี้");
    const upcoming = nextStatus(current);
    if (!upcoming) throw new OrderError("conflict", "ออเดอร์นี้ส่งมอบแล้ว เปลี่ยนสถานะต่อไม่ได้");

    const [updated] = await connection.query<ResultSetHeader>(
      "UPDATE order_005_tb SET status = ? WHERE order_no = ? AND status = ?",
      [upcoming, orderNo, current],
    );
    if (updated.affectedRows !== 1) {
      throw new OrderError("conflict", "สถานะออเดอร์เปลี่ยนไปแล้ว โหลดรายการใหม่");
    }
    const [order] = await selectOrders([orderNo], connection);
    if (!order) throw new OrderError("not_found", "ไม่พบออเดอร์นี้");
    await connection.commit();
    return order;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
