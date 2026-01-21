import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema.js";
import { eq } from "drizzle-orm";

// Load environment variables for local hosting if not set by runtime
import dotenv from 'dotenv';
dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export const db = drizzle(pool, { schema });

const safeQuery = async (table: string, method: string, ...args: any[]) => {
  try {
    const tableObj = (schema as any)[table];
    if (!tableObj) throw new Error(`Table ${table} not found in schema`);

    if (method === 'findMany') {
      try {
        const tableObj = (schema as any)[table];
        if (!tableObj) throw new Error(`Table ${table} not found in schema`);
        
        // Try relational query first
        try {
          const result = await (db.query as any)[table].findMany(args[0] || {});
          return result || [];
        } catch (innerErr) {
          console.error(`Relational findMany error on ${table}, falling back to basic select:`, innerErr);
          // Standard Drizzle select is much more stable
          return await db.select().from(tableObj).execute();
        }
      } catch (err: any) {
        console.error(`FindMany error on ${table}:`, err);
        return [];
      }
    }
    if (method === 'findFirst') {
      try {
        const tableObj = (schema as any)[table];
        if (!tableObj) throw new Error(`Table ${table} not found in schema`);
        
        try {
          return await (db.query as any)[table].findFirst(args[0] || {});
        } catch (innerErr) {
          console.error(`Relational findFirst error on ${table}, falling back to basic select:`, innerErr);
          const [result] = await db.select().from(tableObj).limit(1).execute();
          return result || null;
        }
      } catch (err) {
        console.error(`FindFirst error on ${table}:`, err);
        return null;
      }
    }
    
    if (method === 'insert') {
      try {
        const result = await db.insert(tableObj).values(args[0]).returning();
        console.log(`Successfully inserted into ${table}:`, result[0]);
        return result[0];
      } catch (err) {
        console.error(`Insert error on ${table}:`, err);
        throw err;
      }
    }
    if (method === 'update') {
      try {
        const result = await db.update(tableObj).set(args[1]).where(eq(tableObj.id, args[0])).returning();
        return result[0];
      } catch (err) {
        console.error(`Update error on ${table}:`, err);
        throw err;
      }
    }
    if (method === 'delete') {
      try {
        const result = await db.delete(tableObj).where(eq(tableObj.id, args[0])).returning();
        return result[0];
      } catch (err) {
        console.error(`Delete error on ${table}:`, err);
        throw err;
      }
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
    get: (id: any) => safeQuery('news', 'findFirst', { where: (n: any, { eq }: any) => eq(n.id, id) }),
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
  },
  businessIdeas: {
    list: (params: any) => safeQuery('businessIdeas', 'findMany', params),
    get: (id: any) => safeQuery('businessIdeas', 'findFirst', { where: (b: any) => eq(b.id, id) }),
    create: (data: any) => safeQuery('businessIdeas', 'insert', data),
    update: (id: any, data: any) => safeQuery('businessIdeas', 'update', id, data),
    delete: (id: any) => safeQuery('businessIdeas', 'delete', id)
  }
};
