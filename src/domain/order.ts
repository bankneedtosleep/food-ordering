export const ORDER_STATUSES = ["pending", "preparing", "ready", "completed"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  pending: "preparing",
  preparing: "ready",
  ready: "completed",
  completed: null,
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function nextStatus(status: OrderStatus): OrderStatus | null {
  return NEXT_STATUS[status];
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "รอทำ",
  preparing: "กำลังทำ",
  ready: "พร้อมรับ",
  completed: "รับแล้ว",
};

export const ADVANCE_LABEL: Record<Exclude<OrderStatus, "completed">, string> = {
  pending: "เริ่มทำ",
  preparing: "อาหารพร้อม",
  ready: "ส่งมอบแล้ว",
};

export const STATUS_NOTE: Record<OrderStatus, string> = {
  pending: "ครัวได้รับคำสั่งแล้ว",
  preparing: "กำลังทำให้",
  ready: "รับอาหารได้แล้ว แจ้งชื่อที่เคาน์เตอร์",
  completed: "รับอาหารเรียบร้อย",
};
