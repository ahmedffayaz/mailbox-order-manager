import 'dotenv/config';
import { afterAll, describe, expect, it } from 'vitest';
import { prisma } from '@/lib/db/prisma';
import { createOrder } from './order.service';

const databaseAvailable = Boolean(process.env.DATABASE_URL);

describe.skipIf(!databaseAvailable)('order creation integration', () => {
  const customerId = `integration-${crypto.randomUUID()}`;

  afterAll(async () => {
    await prisma.order.deleteMany({ where: { customerId } });
    await prisma.user.deleteMany({ where: { id: customerId } });
    await prisma.$disconnect();
  });

  it('persists an order, creates its mailbox rows, and returns the same order for a repeated idempotency key', async () => {
    const user = await prisma.user.create({
      data: {
        id: customerId, email: `${customerId}@example.test`, name: 'Integration Customer',
        passwordHash: 'not-used', role: 'CUSTOMER',
      },
    });
    const input = { domain: 'integration.test', provider: 'GOOGLE' as const, mailboxCount: 2 };
    const first = await createOrder(user.id, input, `key-${crypto.randomUUID()}`);
    const second = await createOrder(user.id, input, (await prisma.order.findFirstOrThrow({ where: { customerId: user.id } })).idempotencyKey);

    expect(first.created).toBe(true);
    expect(second.created).toBe(false);
    expect(second.order.id).toBe(first.order.id);
    expect(await prisma.mailbox.count({ where: { orderId: first.order.id } })).toBe(2);
    expect(await prisma.auditLog.count({ where: { orderId: first.order.id, toStatus: 'PENDING' } })).toBe(1);
  });
});
