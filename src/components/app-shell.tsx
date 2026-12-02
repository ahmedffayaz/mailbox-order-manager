import Link from 'next/link';
import { APP_NAME } from '@/config/constants';
import { LogoutButton } from './logout-button';
import type { SessionUser } from '@/lib/auth/session';

export function AppShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const isAdmin = user.role === 'ADMIN';
  return (
    <>
      <header className="topbar"><div className="topbar-inner">
        <Link className="brand" href={isAdmin ? '/admin/orders' : '/orders'}><span className="brand-mark">P</span>{APP_NAME}<span className="brand-divider">/</span><span className="brand-section">{isAdmin ? 'Operations' : 'Workspace'}</span></Link>
        <div className="topbar-user"><span className="user-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="user-name">{user.name}</span><LogoutButton /></div>
      </div></header>
      <main className="main-content">{children}</main>
    </>
  );
}
