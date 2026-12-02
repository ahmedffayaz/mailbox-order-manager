import { getSessionUser, type SessionUser } from './session';
import { ApiError } from '@/lib/http/api-error';

export async function requireApiUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new ApiError('Authentication required.', 401);
  return user;
}

export async function requireApiAdmin(): Promise<SessionUser> {
  const user = await requireApiUser();
  if (user.role !== 'ADMIN') throw new ApiError('Admin access required.', 403);
  return user;
}
