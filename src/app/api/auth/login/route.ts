import { loginSchema } from '@/domain/orders/order.schemas';
import { authenticate } from '@/services/auth.service';
import { createSessionToken, sessionCookieOptions } from '@/lib/auth/session';
import { SESSION_COOKIE_NAME } from '@/config/constants';
import { ApiError, errorResponse } from '@/lib/http/api-error';

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await request.json());
    const user = await authenticate(input.email, input.password);
    if (!user) throw new ApiError('Invalid email or password.', 401);
    const response = Response.json({ user });
    response.headers.append('Set-Cookie', `${SESSION_COOKIE_NAME}=${await createSessionToken(user)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionCookieOptions().maxAge}${sessionCookieOptions().secure ? '; Secure' : ''}`);
    return response;
  } catch (error) {
    return error instanceof Error && error.name === 'ZodError'
      ? Response.json({ error: 'Please enter a valid email and password.' }, { status: 400 })
      : errorResponse(error);
  }
}
