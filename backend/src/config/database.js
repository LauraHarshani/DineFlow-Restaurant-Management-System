import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import { env } from "./env.js";

// Initialize Prisma 7 MariaDB/MySQL adapter
const adapter = new PrismaMariaDb(env.databaseUrl);

// Create and export a single PrismaClient instance
const prisma = new PrismaClient({ adapter });

export default prisma;