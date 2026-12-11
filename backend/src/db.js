import { PrismaClient } from '@prisma/client';

// Локально — DATABASE_URL из .env, в Netlify Function — NETLIFY_DATABASE_URL
const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;

export const prisma = new PrismaClient({
  log: ['warn', 'error'],
  ...(url ? { datasources: { db: { url } } } : {})
});
