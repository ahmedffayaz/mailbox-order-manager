import { requireUser } from '@/lib/auth/guards';
import { AppShell } from '@/components/app-shell';

export default async function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();
  return <AppShell user={user}>{children}</AppShell>;
}
