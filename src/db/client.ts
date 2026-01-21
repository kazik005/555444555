import { blink } from '../lib/blink';

const db = (blink as any).db;

export const dbAdapter = {
  categories: {
    list: async (params?: any) => db.categories.find(params),
    get: async (id: string) => db.categories.findOne({ id }),
    create: async (data: any) => db.categories.upsert(data),
    update: async (id: string, data: any) => db.categories.upsert({ ...data, id }),
    delete: async (id: string) => db.categories.delete({ id }),
  },
  articles: {
    list: async (params?: any) => db.articles.find(params),
    get: async (id: string) => db.articles.findOne({ id }),
    create: async (data: any) => db.articles.upsert(data),
    update: async (id: string, data: any) => db.articles.upsert({ ...data, id }),
    delete: async (id: string) => db.articles.delete({ id }),
  },
  news: {
    list: async (params?: any) => db.news.find(params),
    get: async (id: string) => db.news.findOne({ id }),
    create: async (data: any) => db.news.upsert(data),
    update: async (id: string, data: any) => db.news.upsert({ ...data, id }),
    delete: async (id: string) => db.news.delete({ id }),
  },
  offers: {
    list: async (params?: any) => db.offers.find(params),
    get: async (id: string) => db.offers.findOne({ id }),
    create: async (data: any) => db.offers.upsert(data),
    update: async (id: string, data: any) => db.offers.upsert({ ...data, id }),
    delete: async (id: string) => db.offers.delete({ id }),
  },
  affiliates: {
    list: async (params?: any) => db.affiliates.find(params),
    get: async (id: string) => db.affiliates.findOne({ id }),
    create: async (data: any) => db.affiliates.upsert(data),
    update: async (id: string, data: any) => db.affiliates.upsert({ ...data, id }),
    delete: async (id: string) => db.affiliates.delete({ id }),
  },
  rates: {
    list: async (params?: any) => db.currencyRates.find(params),
    update: async (id: string, data: any) => db.currencyRates.upsert({ ...data, id }),
    delete: async (id: string) => db.currencyRates.delete({ id }),
  },
  promoCodes: {
    list: async (params?: any) => db.promoCodes.find(params),
    create: async (data: any) => db.promoCodes.upsert(data),
    update: async (id: string, data: any) => db.promoCodes.upsert({ ...data, id }),
    delete: async (id: string) => db.promoCodes.delete({ id }),
  },
  forumTopics: {
    list: async (params?: any) => db.forumTopics.find(params),
    create: async (data: any) => db.forumTopics.upsert(data),
    update: async (id: string, data: any) => db.forumTopics.upsert({ ...data, id }),
    delete: async (id: string) => db.forumTopics.delete({ id }),
  }
};
