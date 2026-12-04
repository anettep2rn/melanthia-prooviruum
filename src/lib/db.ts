import { PrismaClient } from "@prisma/client";

// Reads the connection string from the DATABASE_URL environment variable
// (see prisma/schema.prisma). Never hard-code credentials here.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
