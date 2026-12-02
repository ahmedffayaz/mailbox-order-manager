import 'dotenv/config';
import { z } from 'zod';
import { PROVIDER_DEFAULTS, WORKER_DEFAULTS } from './constants';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32),
  PROVIDER_FAILURE_RATE: z.coerce.number().min(0).max(1).default(PROVIDER_DEFAULTS.FAILURE_RATE),
  PROVIDER_CALL_DELAY_MS: z.coerce.number().int().nonnegative().default(PROVIDER_DEFAULTS.CALL_DELAY_MS),
  WORKER_POLL_INTERVAL_MS: z.coerce.number().int().positive().default(WORKER_DEFAULTS.POLL_INTERVAL_MS),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  SESSION_SECRET: process.env.SESSION_SECRET,
  PROVIDER_FAILURE_RATE: process.env.PROVIDER_FAILURE_RATE,
  PROVIDER_CALL_DELAY_MS: process.env.PROVIDER_CALL_DELAY_MS,
  WORKER_POLL_INTERVAL_MS: process.env.WORKER_POLL_INTERVAL_MS,
});
