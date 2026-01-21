import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema.js";
import { eq } from "drizzle-orm";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export const db = drizzle(pool, { schema });

const executeQuery = async (table: string, method: string, ...args: any[]) => {
  try {
    if (method === 'findMany') {
      const params = args[0] || {};
      try {
        // Simple heuristic to check if params is a valid relational query object
        // If it looks like a standard Drizzle findMany config, use it.
        return await (db.query as any)[table].findMany(params);
      } catch (e) {
        console.warn(`Relational query failed for ${table}, falling back to standard query:`, e);
        return await db.select().from((schema as any)[table]).execute();
      }
    }
    if (method === 'findFirst') {
      return await (db.query as any)[table].findFirst(args[0] || {});
    }
    if (method === 'insert') {
      const [res] = await db.insert((schema as any)[table]).values(args[0]).returning();
      return res;
    }
    if (method === 'update') {
      const [res] = await db.update((schema as any)[table]).set(args[1]).where(eq((schema as any)[table].id, args[0])).returning();
      return res;
    }
    if (method === 'delete') {
      const [res] = await db.delete((schema as any)[table]).where(eq((schema as any)[table].id, args[0])).returning();
      return res;
    }
  } catch (error) {
    console.error(`DB Error (${table}.${method}):`, error);
    throw error;
  }
};

export const dbAdapter = {
  categories: {
    list: (params?: any) => executeQuery('categories', 'findMany', params),
    get: (id: number) => executeQuery('categories', 'findFirst', { where: (c: any) => eq(c.id, id) }),
    create: (data: any) => executeQuery('categories', 'insert', data),
    update: (id: number, data: any) => executeQuery('categories', 'update', id, data),
    delete: (id: number) => executeQuery('categories', 'delete', id),
  },
  articles: {
    list: (params?: any) => executeQuery('articles', 'findMany', params),
    get: (id: number) => executeQuery('articles', 'findFirst', { where: (a: any) => eq(a.id, id) }),
    create: (data: any) => executeQuery('articles', 'insert', data),
    update: (id: number, data: any) => executeQuery('articles', 'update', id, data),
    delete: (id: number) => executeQuery('articles', 'delete', id),
  },
  news: {
    list: (params?: any) => executeQuery('news', 'findMany', params),
    get: (id: number) => executeQuery('news', 'findFirst', { where: (n: any) => eq(n.id, id) }),
    create: (data: any) => executeQuery('news', 'insert', data),
    update: (id: number, data: any) => executeQuery('news', 'update', id, data),
    delete: (id: number) => executeQuery('news', 'delete', id),
  },
  offers: {
    list: (params?: any) => executeQuery('offers', 'findMany', params),
    get: (id: number) => executeQuery('offers', 'findFirst', { where: (o: any) => eq(o.id, id) }),
    create: (data: any) => executeQuery('offers', 'insert', data),
    update: (id: number, data: any) => executeQuery('offers', 'update', id, data),
    delete: (id: number) => executeQuery('offers', 'delete', id),
  },
  affiliates: {
    list: (params?: any) => executeQuery('affiliates', 'findMany', params),
    get: (id: number) => executeQuery('affiliates', 'findFirst', { where: (a: any) => eq(a.id, id) }),
    create: (data: any) => executeQuery('affiliates', 'insert', data),
    update: (id: number, data: any) => executeQuery('affiliates', 'update', id, data),
    delete: (id: number) => executeQuery('affiliates', 'delete', id),
  },
  rates: {
    list: (params?: any) => executeQuery('rates', 'findMany', params),
    update: (id: number, data: any) => executeQuery('rates', 'update', id, data),
    delete: (id: number) => executeQuery('rates', 'delete', id),
  },
  promoCodes: {
    list: (params?: any) => executeQuery('promoCodes', 'findMany', params),
    create: (data: any) => executeQuery('promoCodes', 'insert', data),
    update: (id: number, data: any) => executeQuery('promoCodes', 'update', id, data),
    delete: (id: number) => executeQuery('promoCodes', 'delete', id),
  },
  forumTopics: {
    list: (params?: any) => executeQuery('forumTopics', 'findMany', params),
    create: (data: any) => executeQuery('forumTopics', 'insert', data),
    update: (id: number, data: any) => executeQuery('forumTopics', 'update', id, data),
    delete: (id: number) => executeQuery('forumTopics', 'delete', id),
  },
  businessIdeas: {
    list: (params?: any) => executeQuery('businessIdeas', 'findMany', params),
    get: (id: number) => executeQuery('businessIdeas', 'findFirst', { where: (b: any) => eq(b.id, id) }),
    create: (data: any) => executeQuery('businessIdeas', 'insert', data),
    update: (id: number, data: any) => executeQuery('businessIdeas', 'update', id, data),
    delete: (id: number) => executeQuery('businessIdeas', 'delete', id),
  }
};
