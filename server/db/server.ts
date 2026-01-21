import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema.js";
import { eq } from "drizzle-orm";

// Load environment variables for local hosting if not set by runtime
import dotenv from 'dotenv';
dotenv.config();

const pool = new pg.Pool(
  process.env.DATABASE_URL 
    ? { 
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : false 
      }
    : (process.env.PGHOST ? {
        host: process.env.PGHOST,
        port: Number(process.env.PGPORT),
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE,
        ssl: process.env.PGHOST?.includes('helium') ? { rejectUnauthorized: false } : false
      } : {
        // Local Ubuntu configuration
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER || 'metoduser',
        password: process.env.DB_PASSWORD || 'your_password_here', 
        database: process.env.DB_NAME || 'metodb',
        ssl: false
      })
);

export const db = drizzle(pool, { schema });

const safeQuery = async (table: string, method: string, ...args: any[]) => {
  try {
    if (method === 'findMany') {
      return await (db.query as any)[table].findMany(...args);
    }
    if (method === 'findFirst') {
      return await (db.query as any)[table].findFirst(...args);
    }
    const tableObj = (schema as any)[table];
    if (method === 'insert') {
      return await db.insert(tableObj).values(args[0]).returning();
    }
    if (method === 'update') {
      return await db.update(tableObj).set(args[1]).where(eq(tableObj.id, args[0])).returning();
    }
    if (method === 'delete') {
      return await db.delete(tableObj).where(eq(tableObj.id, args[0])).returning();
    }
  } catch (e) {
    console.error(`Query error ${table}.${method}:`, e);
    return method === 'findMany' ? [] : null;
  }
};

export const dbAdapter = {
  categories: {
    list: (params: any) => safeQuery('categories', 'findMany', params),
    get: (id: any) => safeQuery('categories', 'findFirst', { where: (c: any) => eq(c.id, id) }),
    create: (data: any) => safeQuery('categories', 'insert', data),
    update: (id: any, data: any) => safeQuery('categories', 'update', id, data),
    delete: (id: any) => safeQuery('categories', 'delete', id)
  },
  articles: {
    list: (params: any) => safeQuery('articles', 'findMany', params),
    get: (id: any) => safeQuery('articles', 'findFirst', { where: (a: any) => eq(a.id, id) }),
    create: (data: any) => safeQuery('articles', 'insert', data),
    update: (id: any, data: any) => safeQuery('articles', 'update', id, data),
    delete: (id: any) => safeQuery('articles', 'delete', id)
  },
  news: {
    list: (params: any) => safeQuery('news', 'findMany', params),
    get: (id: any) => safeQuery('news', 'findFirst', { where: (n: any) => eq(n.id, id) }),
    create: (data: any) => safeQuery('news', 'insert', data),
    update: (id: any, data: any) => safeQuery('news', 'update', id, data),
    delete: (id: any) => safeQuery('news', 'delete', id)
  },
  offers: {
    list: (params: any) => safeQuery('offers', 'findMany', params),
    get: (id: any) => safeQuery('offers', 'findFirst', { where: (o: any) => eq(o.id, id) }),
    create: (data: any) => safeQuery('offers', 'insert', data),
    update: (id: any, data: any) => safeQuery('offers', 'update', id, data),
    delete: (id: any) => safeQuery('offers', 'delete', id)
  },
  affiliates: {
    list: (params: any) => safeQuery('affiliates', 'findMany', params),
    get: (id: any) => safeQuery('affiliates', 'findFirst', { where: (a: any) => eq(a.id, id) }),
    create: (data: any) => safeQuery('affiliates', 'insert', data),
    update: (id: any, data: any) => safeQuery('affiliates', 'update', id, data),
    delete: (id: any) => safeQuery('affiliates', 'delete', id)
  },
  rates: {
    list: (params: any) => safeQuery('rates', 'findMany', params),
    update: (id: any, data: any) => safeQuery('rates', 'update', id, data),
    delete: (id: any) => safeQuery('rates', 'delete', id)
  },
  promoCodes: {
    list: (params: any) => safeQuery('promoCodes', 'findMany', params),
    create: (data: any) => safeQuery('promoCodes', 'insert', data),
    update: (id: any, data: any) => safeQuery('promoCodes', 'update', id, data),
    delete: (id: any) => safeQuery('promoCodes', 'delete', id)
  },
  forumTopics: {
    list: (params: any) => safeQuery('forumTopics', 'findMany', params),
    create: (data: any) => safeQuery('forumTopics', 'insert', data),
    update: (id: any, data: any) => safeQuery('forumTopics', 'update', id, data),
    delete: (id: any) => safeQuery('forumTopics', 'delete', id)
  }
};
