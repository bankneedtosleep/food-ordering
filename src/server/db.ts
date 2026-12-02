import mysql from "mysql2/promise";

const globalForDb = globalThis as unknown as { pool?: mysql.Pool };

export function getPool() {
  if (!globalForDb.pool) {
    const host = process.env.MYSQL_HOST;
    const user = process.env.MYSQL_USER;
    const database = process.env.MYSQL_DATABASE;
    if (!host || !user || !database) {
      throw new Error("MYSQL_HOST, MYSQL_USER, and MYSQL_DATABASE are required");
    }
    globalForDb.pool = mysql.createPool({
      host,
      port: Number(process.env.MYSQL_PORT ?? 3306),
      user,
      password: process.env.MYSQL_PASSWORD ?? "",
      database,
      waitForConnections: true,
      connectionLimit: 8,
      charset: "utf8mb4",
      timezone: "+07:00",
    });
  }
  return globalForDb.pool;
}
