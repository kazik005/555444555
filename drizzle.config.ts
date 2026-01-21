import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./migrations",
  schema: "./server/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: (process.env.DATABASE_URL 
    ? { 
        url: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : false 
      }
    : {
        host: process.env.PGHOST!,
        port: Number(process.env.PGPORT!),
        user: process.env.PGUSER!,
        password: process.env.PGPASSWORD!,
        database: process.env.PGDATABASE!,
        ssl: process.env.PGHOST?.includes('helium') ? { rejectUnauthorized: false } : false,
      } as any),
});
