import type { OrderStatus } from "@/domain/order";

export type Category = {
  id: number;
  name: string;
};

export type Food = {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string;
  priceBaht: string;
  imageKey: string;
};

export type OrderItem = {
  foodName: string;
  quantity: number;
  unitPriceBaht: string;
  lineTotalBaht: string;
};

export type Order = {
  orderNo: string;
  customerName: string;
  status: OrderStatus;
  totalBaht: string;
  createdAt: string;
  items: OrderItem[];
};

export type OrderCounts = Record<OrderStatus, number>;

export type OrderList = {
  orders: Order[];
  counts: OrderCounts;
  total: number;
  page: number;
  perPage: number;
};
