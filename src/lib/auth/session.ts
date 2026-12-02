import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { env } from '@/config/env';
import { SESSION_COOKIE_NAME, SESSION_DURATION_SECONDS } from '@/config/constants';

const secret = new TextEncoder().encode(env.SESSION_SECRET);

export type SessionUser = { id: string; email: string; name: string; role: 'ADMIN' | 'CUSTOMER' };

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT(user)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(secret);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (
      typeof payload.id !== 'string' || typeof payload.email !== 'string' ||
      typeof payload.name !== 'string' || !['ADMIN', 'CUSTOMER'].includes(String(payload.role))
    ) return null;
    return { id: payload.id, email: payload.email, name: payload.name, role: payload.role as SessionUser['role'] };
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  };
}
