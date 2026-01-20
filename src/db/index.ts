import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";
import { eq } from "drizzle-orm";

const connection = await mysql.createConnection((import.meta as any).env.VITE_DATABASE_URL || process.env.DATABASE_URL!);
export const db = drizzle(connection, { schema, mode: "default" });

// Adapter for smooth migration from blink.db
export const dbAdapter = {
  categories: {
    list: async (params?: any) => {
      return await db.query.categories.findMany(params);
    },
    get: async (id: number) => {
      return await db.query.categories.findFirst({ where: (c) => eq(c.id, id) });
    },
    create: async (data: any) => {
      return await db.insert(schema.categories).values(data);
    },
    update: async (id: number, data: any) => {
      return await db.update(schema.categories).set(data).where(eq(schema.categories.id, id));
    },
    delete: async (id: number) => {
      return await db.delete(schema.categories).where(eq(schema.categories.id, id));
    }
  },
  articles: {
    list: async (params?: any) => {
      return await db.query.articles.findMany(params);
    },
    create: async (data: any) => {
      return await db.insert(schema.articles).values(data);
    }
  },
  news: {
    list: async (params?: any) => {
      return await db.query.news.findMany(params);
    },
    create: async (data: any) => {
      return await db.insert(schema.news).values(data);
    }
  }
};
