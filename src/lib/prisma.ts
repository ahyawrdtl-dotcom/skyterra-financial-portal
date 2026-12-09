import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  __skyterraPrisma?: PrismaClient;
};

export const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());

export const prisma =
  globalForPrisma.__skyterraPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__skyterraPrisma = prisma;
}
