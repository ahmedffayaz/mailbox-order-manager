import { env } from '@/config/env';
import { prisma } from '@/lib/db/prisma';
import { claimNextPendingOrder } from './queue.repository';
import { processOrder } from './order.processor';

async function run(): Promise<void> {
  const once = process.argv.includes('--once');
  console.info(`Mailbox worker started${once ? ' (one pass)' : ''}.`);
  try {
    do {
      const orderId = await claimNextPendingOrder();
      if (orderId) {
        console.info(`Processing order ${orderId}.`);
        try {
          await processOrder(orderId);
          console.info(`Finished order ${orderId}.`);
        } catch (error) {
          console.error(`Worker failed while processing order ${orderId}:`, error);
        }
      } else if (!once) {
        await new Promise((resolve) => setTimeout(resolve, env.WORKER_POLL_INTERVAL_MS));
      }
      if (once) break;
    } while (true);
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((error: unknown) => {
  console.error('Mailbox worker stopped:', error);
  process.exitCode = 1;
});
