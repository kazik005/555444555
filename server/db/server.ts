import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema.js";
import { eq } from "drizzle-orm";

const dbConfig = {
  uri: process.env.DATABASE_URL
};

let dbInstance: any = null;

export const getDb = async () => {
  if (dbInstance) return dbInstance;
  if (!dbConfig.uri) {
    console.warn("DATABASE_URL is not defined, using mock database instance");
    return null;
  }
  try {
    const connection = await mysql.createConnection(dbConfig.uri);
    dbInstance = drizzle(connection, { schema, mode: "default" });
    return dbInstance;
  } catch (e) {
    console.error("Failed to connect to database:", e);
    return null;
  }
};

const safeQuery = async (table: string, method: string, ...args: any[]) => {
  const db = await getDb();
  if (!db) {
    console.error(`Database not connected for ${table}.${method}`);
    return [];
  }
  try {
    if (method === 'findMany') return await db.query[table].findMany(...args);
    if (method === 'findFirst') return await db.query[table].findFirst(...args);
    if (method === 'insert') return await db.insert(schema[table as keyof typeof schema]).values(args[0]);
    if (method === 'update') return await db.update(schema[table as keyof typeof schema]).set(args[1]).where(eq((schema[table as keyof typeof schema] as any).id, args[0]));
    if (method === 'delete') return await db.delete(schema[table as keyof typeof schema]).where(eq((schema[table as keyof typeof schema] as any).id, args[0]));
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
