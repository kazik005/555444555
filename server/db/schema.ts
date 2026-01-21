import { pgTable, serial, varchar, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  type: varchar("type", { length: 50 }).notNull(),
  icon: varchar("icon", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  imageUrl: varchar("image_url", { length: 500 }),
  categoryId: integer("category_id").references(() => categories.id),
  status: varchar("status", { length: 20 }).default("draft"),
  isFeatured: boolean("is_featured").default(false),
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  imageUrl: varchar("image_url", { length: 500 }),
  sourceUrl: varchar("source_url", { length: 500 }),
  categoryId: integer("category_id").references(() => categories.id),
  status: varchar("status", { length: 20 }).default("published"),
  isFeatured: boolean("is_featured").default(false),
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  type: varchar("type", { length: 50 }).notNull(),
  bankName: varchar("bank_name", { length: 255 }),
  logoUrl: varchar("logo_url", { length: 500 }),
  affiliateUrl: varchar("affiliate_url", { length: 500 }).notNull(),
  minRate: varchar("min_rate", { length: 50 }),
  maxAmount: varchar("max_amount", { length: 50 }),
  term: varchar("term", { length: 100 }),
  isFeatured: boolean("is_featured").default(false),
  rating: integer("rating").default(0),
  categoryId: integer("category_id").references(() => categories.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const affiliates = pgTable("affiliates", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  network: varchar("network", { length: 100 }),
  referralId: varchar("referral_id", { length: 255 }),
  dashboardUrl: varchar("dashboard_url", { length: 500 }),
  apiKey: varchar("api_key", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rates = pgTable("rates", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  rate: varchar("rate", { length: 50 }).notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const promoCodes = pgTable("promo_codes", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull(),
  description: text("description"),
  storeName: varchar("store_name", { length: 255 }),
  discount: varchar("discount", { length: 100 }),
  expiryDate: timestamp("expiry_date"),
  affiliateUrl: varchar("affiliate_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const forumTopics = pgTable("forum_topics", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  authorId: varchar("author_id", { length: 100 }),
  views: integer("views").default(0),
  repliesCount: integer("replies_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const businessIdeas = pgTable("business_ideas", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  investment: varchar("investment", { length: 100 }),
  profit: varchar("profit", { length: 100 }),
  payback: varchar("payback", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});
