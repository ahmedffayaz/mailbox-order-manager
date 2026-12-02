import { Prisma, type OrderStatus, type MailboxProvider } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';

export const orderRepository = {
  findByIdempotencyKey(customerId: string, idempotencyKey: string) {
    return prisma.order.findUnique({ where: { customerId_idempotencyKey: { customerId, idempotencyKey } } });
  },

  create(input: {
    customerId: string; domain: string; provider: MailboxProvider;
    mailboxCount: number; idempotencyKey: string;
  }) {
    const addresses = Array.from({ length: input.mailboxCount }, (_, index) => ({
      address: `mailbox${String(index + 1).padStart(2, '0')}@${input.domain}`,
    }));
    return prisma.order.create({
      data: {
        ...input,
        mailboxes: { create: addresses },
        auditLogs: { create: { toStatus: 'PENDING', actorId: input.customerId, reason: 'Order created' } },
      },
      select: { id: true, status: true, createdAt: true },
    });
  },

  listForCustomer(customerId: string) {
    return prisma.order.findMany({
      where: { customerId }, orderBy: { createdAt: 'desc' },
      select: { id: true, domain: true, provider: true, mailboxCount: true, status: true, createdAt: true },
    });
  },

  findCustomerOrder(id: string, customerId: string) {
    return prisma.order.findFirst({
      where: { id, customerId },
      include: { mailboxes: { orderBy: { createdAt: 'asc' } }, auditLogs: { orderBy: { createdAt: 'asc' } } },
    });
  },

  async listAll(filters: { status?: OrderStatus; provider?: MailboxProvider; page: number; pageSize: number }) {
    const where: Prisma.OrderWhereInput = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.provider ? { provider: filters.provider } : {}),
    };
    const [items, total] = await prisma.$transaction([
      prisma.order.findMany({
        where, orderBy: { createdAt: 'desc' }, skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize, include: { customer: { select: { name: true, email: true } } },
      }),
      prisma.order.count({ where }),
    ]);
    return { items, total };
  },

  getStatus(id: string) {
    return prisma.order.findUnique({ where: { id }, select: { id: true, status: true } });
  },
};
