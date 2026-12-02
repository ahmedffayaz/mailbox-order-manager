import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db/prisma';
import { requireUser } from '@/lib/auth/guards';
import { StatusBadge } from '@/components/status-badge';

export const metadata: Metadata = { title: 'Order detail' };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, ...(user.role === 'ADMIN' ? {} : { customerId: user.id }) },
    include: { mailboxes: { orderBy: { createdAt: 'asc' } }, auditLogs: { orderBy: { createdAt: 'asc' } } },
  });
  if (!order) notFound();
  return <>
    <Link href={user.role === 'ADMIN' ? '/admin/orders' : '/orders'} className="back-link">← {user.role === 'ADMIN' ? 'All orders' : 'My orders'}</Link>
    <div className="page-heading"><div><div className="eyebrow">ORDER DETAIL</div><h1>{order.domain}</h1><p className="muted">Submitted {order.createdAt.toLocaleString()}</p></div><StatusBadge status={order.status} /></div>
    <div className="detail-grid"><section className="panel"><div className="panel-heading"><div><h2>Mailbox accounts</h2><p className="muted">Provisioning status for each requested account.</p></div><span className="count-label">{order.mailboxCount} requested</span></div>
      <div className="mailbox-list">{order.mailboxes.map((mailbox) => <div className="mailbox-row" key={mailbox.id}><span className="mailbox-icon">@</span><span className="mailbox-address">{mailbox.address}</span><StatusBadge status={mailbox.status} />{mailbox.error && <small className="mailbox-error">{mailbox.error}</small>}</div>)}</div>
    </section><aside className="panel audit-panel"><div className="panel-heading"><div><h2>Activity</h2><p className="muted">Order status history.</p></div></div><ol className="timeline">{order.auditLogs.map((log) => <li key={log.id}><span className="timeline-dot" /><div><strong>{log.toStatus.toLowerCase()}</strong><time>{log.createdAt.toLocaleString()}</time>{log.reason && <p>{log.reason}</p>}{log.actorEmail && <small>by {log.actorEmail}</small>}</div></li>)}</ol></aside></div>
  </>;
}
