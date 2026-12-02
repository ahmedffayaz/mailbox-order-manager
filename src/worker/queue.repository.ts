import type { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { assertValidTransition } from '@/domain/orders/state-machine';

type ClaimedOrder = { id: string; status: OrderStatus };

export async function claimNextPendingOrder(): Promise<string | null> {
  return prisma.$transaction(async (transaction) => {
    const rows = await transaction.$queryRaw<ClaimedOrder[]>`
      SELECT id, status FROM "Order"
      WHERE status = 'PENDING'::"OrderStatus"
      ORDER BY "createdAt" ASC
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    `;
    const order = rows[0];
    if (!order) return null;
    assertValidTransition(order.status, 'PROVISIONING');
    await transaction.order.update({ where: { id: order.id }, data: { status: 'PROVISIONING' } });
    await transaction.auditLog.create({
      data: {
        orderId: order.id, fromStatus: order.status, toStatus: 'PROVISIONING',
        reason: 'Worker claimed order',
      },
    });
    await transaction.mailbox.updateMany({
      where: { orderId: order.id, status: 'PENDING' }, data: { status: 'PROVISIONING' },
    });
    return order.id;
  });
}
