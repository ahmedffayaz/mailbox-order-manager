'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/api';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      const result = await api.login(String(data.get('email')), String(data.get('password')));
      router.push(result.user.role === 'ADMIN' ? '/admin/orders' : '/orders');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in.');
    } finally { setBusy(false); }
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <label>Email address<input name="email" type="email" autoComplete="username" required placeholder="you@company.com" /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required placeholder="Enter your password" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
