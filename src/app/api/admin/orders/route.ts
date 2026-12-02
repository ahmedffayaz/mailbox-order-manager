import { ZodError } from 'zod';
import { adminOrderQuerySchema } from '@/domain/orders/order.schemas';
import { listAdminOrders } from '@/services/order.service';
import { requireApiAdmin } from '@/lib/auth/api-guards';
import { errorResponse } from '@/lib/http/api-error';

export async function GET(request: Request) {
  try {
    await requireApiAdmin();
    const parsed = adminOrderQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return Response.json(await listAdminOrders(parsed));
  } catch (error) {
    if (error instanceof ZodError) return Response.json({ error: 'Invalid filters or page number.' }, { status: 400 });
    return errorResponse(error);
  }
}
