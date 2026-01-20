import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";
import { eq } from "drizzle-orm";

// Database configuration
const dbConfig = {
  uri: (import.meta as any).env.VITE_DATABASE_URL || process.env.DATABASE_URL
};

// Singleton connection to be used in server-side contexts
let dbInstance: any = null;

export const getDb = async () => {
  if (dbInstance) return dbInstance;
  
  if (!dbConfig.uri) {
    throw new Error("DATABASE_URL is not defined");
  }

  const connection = await mysql.createConnection(dbConfig.uri);
  dbInstance = drizzle(connection, { schema, mode: "default" });
  return dbInstance;
};

// Adapter for smooth migration from blink.db
export const dbAdapter = {
  categories: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.categories.findMany(params);
    },
    get: async (id: number) => {
      const db = await getDb();
      return await db.query.categories.findFirst({ where: (c: any) => eq(c.id, id) });
    },
    create: async (data: any) => {
      const db = await getDb();
      return await db.insert(schema.categories).values(data);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.categories).set(data).where(eq(schema.categories.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.categories).where(eq(schema.categories.id, id));
    }
  },
  articles: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.articles.findMany(params);
    },
    get: async (id: number) => {
      const db = await getDb();
      return await db.query.articles.findFirst({ where: (a: any) => eq(a.id, id) });
    },
    create: async (data: any) => {
      const db = await getDb();
      return await db.insert(schema.articles).values(data);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.articles).set(data).where(eq(schema.articles.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.articles).where(eq(schema.articles.id, id));
    }
  },
  news: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.news.findMany(params);
    },
    get: async (id: number) => {
      const db = await getDb();
      return await db.query.news.findFirst({ where: (n: any) => eq(n.id, id) });
    },
    create: async (data: any) => {
      const db = await getDb();
      return await db.insert(schema.news).values(data);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.news).set(data).where(eq(schema.news.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.news).where(eq(schema.news.id, id));
    }
  },
  offers: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.offers.findMany(params);
    },
    get: async (id: number) => {
      const db = await getDb();
      return await db.query.offers.findFirst({ where: (o: any) => eq(o.id, id) });
    },
    create: async (data: any) => {
      const db = await getDb();
      return await db.insert(schema.offers).values(data);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.offers).set(data).where(eq(schema.offers.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.offers).where(eq(schema.offers.id, id));
    }
  },
  affiliates: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.affiliates.findMany(params);
    },
    get: async (id: number) => {
      const db = await getDb();
      return await db.query.affiliates.findFirst({ where: (a: any) => eq(a.id, id) });
    },
    create: async (data: any) => {
      const db = await getDb();
      return await db.insert(schema.affiliates).values(data);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.affiliates).set(data).where(eq(schema.affiliates.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.affiliates).where(eq(schema.affiliates.id, id));
    }
  },
  rates: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.rates.findMany(params);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.rates).set(data).where(eq(schema.rates.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.rates).where(eq(schema.rates.id, id));
    }
  },
  promoCodes: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.promoCodes.findMany(params);
    },
    create: async (data: any) => {
      const db = await getDb();
      return await db.insert(schema.promoCodes).values(data);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.promoCodes).set(data).where(eq(schema.promoCodes.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.promoCodes).where(eq(schema.promoCodes.id, id));
    }
  },
  forumTopics: {
    list: async (params?: any) => {
      const db = await getDb();
      return await db.query.forumTopics.findMany(params);
    },
    create: async (data: any) => {
      const db = await getDb();
      return await db.insert(schema.forumTopics).values(data);
    },
    update: async (id: number, data: any) => {
      const db = await getDb();
      return await db.update(schema.forumTopics).set(data).where(eq(schema.forumTopics.id, id));
    },
    delete: async (id: number) => {
      const db = await getDb();
      return await db.delete(schema.forumTopics).where(eq(schema.forumTopics.id, id));
    }
  }
};
