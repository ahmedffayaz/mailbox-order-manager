import type { MailboxProvider } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { transitionOrder } from '@/services/order.service';
import { getProvisioner } from './provider';

export async function processOrder(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { id: orderId }, include: { mailboxes: { where: { status: 'PROVISIONING' }, orderBy: { createdAt: 'asc' } } },
  });
  if (!order || order.status !== 'PROVISIONING') return;
  const provider = getProvisioner(order.provider as MailboxProvider);

  for (const mailbox of order.mailboxes) {
    let result;
    try {
      result = await provider.provision(mailbox.address);
    } catch (error) {
      result = {
        ok: false as const,
        error: error instanceof Error ? error.message : 'Provider request failed unexpectedly.',
      };
    }
    await prisma.mailbox.update({
      where: { id: mailbox.id },
      data: result.ok ? { status: 'ACTIVE', error: null } : { status: 'FAILED', error: result.error },
    });
  }

  const failedCount = await prisma.mailbox.count({ where: { orderId, status: 'FAILED' } });
  await transitionOrder(
    orderId,
    failedCount > 0 ? 'FAILED' : 'ACTIVE',
    {},
    failedCount > 0 ? `${failedCount} mailbox(es) failed provisioning` : 'All mailboxes provisioned',
  );
}
