import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guards';
import { orderRepository } from '@/repositories/order.repository';
import { StatusBadge } from '@/components/status-badge';

export const metadata: Metadata = { title: 'My orders' };

export default async function OrdersPage() {
  const user = await requireUser();
  if (user.role === 'ADMIN') return <div className="page-heading"><h1>Use the operations portal</h1><Link href="/admin/orders" className="button button-primary">View all orders</Link></div>;
  const orders = await orderRepository.listForCustomer(user.id);
  return <>
    <div className="page-heading"><div><div className="eyebrow">CUSTOMER WORKSPACE</div><h1>Your orders</h1><p className="muted">Track mailbox provisioning from request to completion.</p></div><Link href="/orders/new" className="button button-primary"><span aria-hidden="true">＋</span> New order</Link></div>
    {orders.length ? <section className="panel table-panel"><div className="panel-heading"><h2>Recent orders</h2><span className="count-label">{orders.length} total</span></div><div className="table-scroll"><table><thead><tr><th>Domain</th><th>Provider</th><th>Mailboxes</th><th>Status</th><th>Submitted</th><th /></tr></thead><tbody>
      {orders.map((order) => <tr key={order.id}><td className="cell-primary">{order.domain}</td><td>{order.provider === 'GOOGLE' ? 'Google Workspace' : 'Microsoft 365'}</td><td>{order.mailboxCount}</td><td><StatusBadge status={order.status} /></td><td>{order.createdAt.toLocaleDateString()}</td><td><Link href={`/orders/${order.id}`} className="table-link">View details →</Link></td></tr>)}
    </tbody></table></div></section> : <section className="empty-state panel"><div className="empty-icon">✳</div><h2>No orders yet</h2><p className="muted">Create an order to start provisioning mailboxes for your domain.</p><Link href="/orders/new" className="button button-primary">Create your first order</Link></section>}
  </>;
}
