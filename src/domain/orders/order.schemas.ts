import { z } from 'zod';
import { ORDER_LIMITS, ORDER_STATUSES, PROVIDERS } from '@/config/constants';

export const createOrderSchema = z.object({
  domain: z.string().trim().toLowerCase().min(3).max(253).regex(
    /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/,
    'Enter a valid domain, for example example.com.',
  ),
  provider: z.enum(PROVIDERS),
  mailboxCount: z.coerce.number().int().min(ORDER_LIMITS.MIN_MAILBOXES).max(ORDER_LIMITS.MAX_MAILBOXES),
});

export const adminOrderQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  provider: z.enum(PROVIDERS).optional(),
  page: z.coerce.number().int().positive().default(1),
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
