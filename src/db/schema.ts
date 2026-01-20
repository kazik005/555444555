import { mysqlTable, serial, varchar, text, timestamp, integer, boolean } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = mysqlTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  type: varchar("type", { length: 50 }).notNull(), // 'offer', 'article', 'forum', 'crypto'
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const articles = mysqlTable("articles", {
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

export const news = mysqlTable("news", {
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

export const offers = mysqlTable("offers", {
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

export const affiliates = mysqlTable("affiliates", {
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

export const rates = mysqlTable("rates", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  rate: integer("rate").notNull(),
  updatedAt: timestamp("updated_at").onUpdateNow(),
});

export const promoCodes = mysqlTable("promo_codes", {
  id: serial("id").primaryKey(),
  storeName: varchar("store_name", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }).notNull(),
  discount: varchar("discount", { length: 100 }),
  description: text("description"),
  expiryDate: timestamp("expiry_date"),
  link: varchar("link", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const forumTopics = mysqlTable("forum_topics", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  isApproved: boolean("is_approved").default(false),
  isPinned: boolean("is_pinned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});
