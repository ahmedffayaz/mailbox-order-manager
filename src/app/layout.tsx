import type { Metadata } from 'next';
import './globals.css';
import { APP_NAME } from '@/config/constants';

export const metadata: Metadata = {
  title: { default: `${APP_NAME} · Mailbox operations`, template: `%s · ${APP_NAME}` },
  description: 'A simple mailbox provisioning order manager.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
