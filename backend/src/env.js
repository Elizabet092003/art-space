import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().default(''),
  JWT_SECRET: z.string().min(16).default('dev-secret-change-me-please'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,https://elizabet092003.github.io'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development')
});

export const env = schema.parse(process.env);
