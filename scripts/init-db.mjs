import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index < 0) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function statements(file) {
  return readFileSync(file, "utf8")
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);
}

loadEnv(path.join(root, ".env.local"));
loadEnv(path.join(root, ".env"));

const database = process.env.MYSQL_DATABASE ?? "food_005";
if (!/^[A-Za-z0-9_]+$/.test(database)) {
  throw new Error("MYSQL_DATABASE may contain only letters, numbers, and underscore");
}

const connection = await mysql.createConnection({
  host: process.env.MYSQL_HOST ?? "127.0.0.1",
  port: Number(process.env.MYSQL_PORT ?? 3306),
  user: process.env.MYSQL_USER ?? "root",
  password: process.env.MYSQL_PASSWORD ?? "",
  charset: "utf8mb4",
});

try {
  await connection.query(`USE \`${database}\``);
  console.log(`using existing database ${database}`);
} catch (error) {
  if (!error || error.code !== "ER_BAD_DB_ERROR") throw error;
  await connection.query(
    `CREATE DATABASE \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await connection.query(`USE \`${database}\``);
  console.log(`created database ${database}`);
}

for (const file of ["schema.sql", "seed.sql"]) {
  for (const statement of statements(path.join(root, "db", file))) {
    await connection.query(statement);
  }
}

const [rows] = await connection.query(
  "SELECT (SELECT COUNT(*) FROM category_005_tb) AS categories, (SELECT COUNT(*) FROM food_005_tb) AS foods",
);
console.log(rows);
await connection.end();
