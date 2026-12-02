import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { APP_NAME } from '@/config/constants';
import { getSessionUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === 'ADMIN' ? '/admin/orders' : '/orders');
  return <main className="auth-page">
    <div className="auth-brand"><span className="brand-mark">P</span>{APP_NAME}</div>
    <section className="auth-card"><div className="eyebrow">CUSTOMER PORTAL</div><h1>Welcome back</h1><p className="muted">Sign in to manage your mailbox orders.</p><LoginForm /></section>
    <p className="auth-footnote">Internal mailbox operations</p>
  </main>;
}
