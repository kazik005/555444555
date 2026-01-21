import { pgTable, serial, varchar, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  type: varchar("type", { length: 50 }).notNull(), // 'offer', 'article', 'forum', 'crypto'
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  imageUrl: varchar("image_url", { length: 500 }),
  categoryId: integer("category_id").references(() => categories.id),
  status: varchar("status", { length: 50 }).default("draft"),
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow(),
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
  views: integer("views").default(0),
  status: varchar("status", { length: 50 }).default("published"),
  isFeatured: boolean("is_featured").default(false),
  metaTitle: varchar("meta_title", { length: 255 }),
  metaDescription: text("meta_description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 500 }),
  externalUrl: varchar("external_url", { length: 500 }),
  rating: integer("rating").default(0),
  isFeatured: boolean("is_featured").default(false),
  minAmount: integer("min_amount"),
  maxAmount: integer("max_amount"),
  rate: integer("rate"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const affiliates = pgTable("affiliates", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 500 }),
  externalUrl: varchar("external_url", { length: 500 }),
  conditions: text("conditions"),
  payout: varchar("payout", { length: 255 }),
  status: varchar("status", { length: 50 }).default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rates = pgTable("rates", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  rate: integer("rate").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const promoCodes = pgTable("promo_codes", {
  id: serial("id").primaryKey(),
  storeName: varchar("store_name", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }).notNull(),
  discount: varchar("discount", { length: 100 }),
  description: text("description"),
  expiryDate: timestamp("expiry_date"),
  link: varchar("link", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const businessIdeas = pgTable("business_ideas", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  imageUrl: varchar("image_url", { length: 500 }),
  categoryId: integer("category_id").references(() => categories.id),
  investmentAmount: varchar("investment_amount", { length: 100 }),
  profitability: varchar("profitability", { length: 100 }),
  status: varchar("status", { length: 50 }).default("published"),
  createdAt: timestamp("created_at").defaultNow(),
});
