import { ZodError } from 'zod';
import { createOrderSchema } from '@/domain/orders/order.schemas';
import { createOrder } from '@/services/order.service';
import { requireApiUser } from '@/lib/auth/api-guards';
import { ApiError, errorResponse } from '@/lib/http/api-error';
import { orderRepository } from '@/repositories/order.repository';

export async function GET() {
  try {
    const user = await requireApiUser();
    return Response.json({ orders: await orderRepository.listForCustomer(user.id) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const idempotencyKey = request.headers.get('Idempotency-Key');
    if (!idempotencyKey || idempotencyKey.length > 128) {
      throw new ApiError('A valid Idempotency-Key header is required.', 400);
    }
    const input = createOrderSchema.parse(await request.json());
    const result = await createOrder(user.id, input, idempotencyKey);
    return Response.json({ order: result.order, created: result.created }, { status: result.created ? 201 : 200 });
  } catch (error) {
    if (error instanceof ZodError) return Response.json({ error: error.issues[0]?.message ?? 'Invalid order input.' }, { status: 400 });
    return errorResponse(error);
  }
}
