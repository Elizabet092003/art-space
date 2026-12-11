import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

// Локально и в облаке — DATABASE_URL. Драйвер pg нужен, чтобы Prisma проходила
// через пулер Supabase (IPv4): движок Prisma на пулере зависает.
const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL || process.env.NETLIFY_DB_URL;

export const prisma = url
  ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }), log: ['warn', 'error'] })
  : new PrismaClient({ log: ['warn', 'error'] });
