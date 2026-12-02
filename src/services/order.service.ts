import { Prisma, type OrderStatus } from '@prisma/client';
import { orderRepository } from '@/repositories/order.repository';
import { assertValidTransition } from '@/domain/orders/state-machine';
import { ApiError } from '@/lib/http/api-error';
import { PAGINATION } from '@/config/constants';
import { prisma } from '@/lib/db/prisma';

export async function createOrder(
  customerId: string,
  input: { domain: string; provider: 'GOOGLE' | 'MICROSOFT'; mailboxCount: number },
  idempotencyKey: string,
) {
  const existing = await orderRepository.findByIdempotencyKey(customerId, idempotencyKey);
  if (existing) return { order: existing, created: false };
  try {
    const order = await orderRepository.create({ customerId, ...input, idempotencyKey });
    return { order, created: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const racedOrder = await orderRepository.findByIdempotencyKey(customerId, idempotencyKey);
      if (racedOrder) return { order: racedOrder, created: false };
    }
    throw error;
  }
}

export async function transitionOrder(
  orderId: string,
  toStatus: OrderStatus,
  actor: { id?: string; email?: string },
  reason: string,
) {
  return prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({ where: { id: orderId }, select: { status: true } });
    if (!order) throw new ApiError('Order not found.', 404);
    assertValidTransition(order.status, toStatus);
    const updated = await transaction.order.update({ where: { id: orderId }, data: { status: toStatus } });
    await transaction.auditLog.create({
      data: {
        orderId, fromStatus: order.status, toStatus, actorId: actor.id,
        actorEmail: actor.email, reason,
      },
    });
    return updated;
  });
}

export async function retryFailedOrder(orderId: string, actor: { id: string; email: string }) {
  const order = await orderRepository.getStatus(orderId);
  if (!order) throw new ApiError('Order not found.', 404);
  if (order.status !== 'FAILED') throw new ApiError('Only failed orders can be retried.', 409);
  return prisma.$transaction(async (transaction) => {
    const current = await transaction.order.findUnique({ where: { id: orderId }, select: { status: true } });
    if (!current) throw new ApiError('Order not found.', 404);
    assertValidTransition(current.status, 'PENDING');
    const updated = await transaction.order.update({ where: { id: orderId }, data: { status: 'PENDING' } });
    await transaction.mailbox.updateMany({
      where: { orderId, status: 'FAILED' }, data: { status: 'PENDING', error: null },
    });
    await transaction.auditLog.create({
      data: {
        orderId, fromStatus: current.status, toStatus: 'PENDING',
        actorId: actor.id, actorEmail: actor.email, reason: 'Admin retried failed order',
      },
    });
    return updated;
  });
}

export async function listAdminOrders(filters: { status?: OrderStatus; provider?: 'GOOGLE' | 'MICROSOFT'; page: number }) {
  const result = await orderRepository.listAll({ ...filters, pageSize: PAGINATION.PAGE_SIZE });
  return { ...result, page: filters.page, pageSize: PAGINATION.PAGE_SIZE };
}
