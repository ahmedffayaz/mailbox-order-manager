import { requireApiUser } from '@/lib/auth/api-guards';
import { ApiError, errorResponse } from '@/lib/http/api-error';
import { orderRepository } from '@/repositories/order.repository';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;
    const order = user.role === 'ADMIN'
      ? await (await import('@/lib/db/prisma')).prisma.order.findUnique({
          where: { id }, include: { mailboxes: { orderBy: { createdAt: 'asc' } }, auditLogs: { orderBy: { createdAt: 'asc' } } },
        })
      : await orderRepository.findCustomerOrder(id, user.id);
    if (!order) throw new ApiError('Order not found.', 404);
    return Response.json({ order });
  } catch (error) {
    return errorResponse(error);
  }
}
