import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const connection = await mysql.createConnection(import.meta.env.VITE_DATABASE_URL || process.env.DATABASE_URL!);
export const db = drizzle(connection, { schema, mode: "default" });
