'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/api';

export function LogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    try { await api.logout(); } finally { router.push('/login'); router.refresh(); }
  }
  return <button className="button button-ghost button-small" onClick={handleLogout}>Sign out</button>;
}
