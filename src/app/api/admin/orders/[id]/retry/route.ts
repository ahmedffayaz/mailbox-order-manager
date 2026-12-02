import { requireApiAdmin } from '@/lib/auth/api-guards';
import { errorResponse } from '@/lib/http/api-error';
import { retryFailedOrder } from '@/services/order.service';

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireApiAdmin();
    const { id } = await context.params;
    const order = await retryFailedOrder(id, { id: admin.id, email: admin.email });
    return Response.json({ order });
  } catch (error) {
    return errorResponse(error);
  }
}
