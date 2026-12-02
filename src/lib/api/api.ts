import { ENDPOINTS } from './endpoints';

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown };

async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload !== null && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : 'Something went wrong. Please try again.';
    throw new Error(message);
  }
  return payload as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ user: { id: string; name: string; email: string; role: string } }>(
      ENDPOINTS.AUTH.LOGIN,
      { method: 'POST', body: { email, password } },
    ),
  logout: () => request<{ success: boolean }>(ENDPOINTS.AUTH.LOGOUT, { method: 'POST' }),
  createOrder: (input: { domain: string; provider: string; mailboxCount: number }, key: string) =>
    request<{ order: { id: string } }>(ENDPOINTS.ORDERS.CREATE, {
      method: 'POST', headers: { 'Idempotency-Key': key }, body: input,
    }),
  retryOrder: (id: string) =>
    request<{ order: { id: string } }>(ENDPOINTS.ORDERS.RETRY(id), { method: 'POST' }),
};
