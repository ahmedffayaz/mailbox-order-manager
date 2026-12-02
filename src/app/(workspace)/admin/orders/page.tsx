import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/guards';
import { listAdminOrders } from '@/services/order.service';
import { StatusBadge } from '@/components/status-badge';
import { RetryButton } from '@/components/retry-button';
import { ORDER_STATUSES, PROVIDERS } from '@/config/constants';

export const metadata: Metadata = { title: 'Operations orders' };
type Search = Promise<{ status?: string; provider?: string; page?: string }>;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Search }) {
  const user = await requireUser(); if (user.role !== 'ADMIN') redirect('/orders');
  const search = await searchParams;
  const status = ORDER_STATUSES.find((value) => value === search.status);
  const provider = PROVIDERS.find((value) => value === search.provider);
  const parsedPage = Number(search.page ?? '1'); const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const result = await listAdminOrders({ status, provider, page });
  const pageCount = Math.max(1, Math.ceil(result.total / result.pageSize));
  const query = (nextPage: number) => {
    const params = new URLSearchParams(); if (status) params.set('status', status); if (provider) params.set('provider', provider); params.set('page', String(nextPage)); return `/admin/orders?${params}`;
  };
  return <>
    <div className="page-heading"><div><div className="eyebrow">OPERATIONS</div><h1>Mailbox orders</h1><p className="muted">Review requests across all customer accounts.</p></div><span className="total-pill"><b>{result.total}</b> total orders</span></div>
    <section className="panel table-panel"><div className="panel-heading admin-filters"><h2>All orders <span className="count-label">{result.total}</span></h2><form className="filter-form"><select name="status" defaultValue={status ?? ''} aria-label="Filter by status"><option value="">All statuses</option>{ORDER_STATUSES.map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}</select><select name="provider" defaultValue={provider ?? ''} aria-label="Filter by provider"><option value="">All providers</option>{PROVIDERS.map((value) => <option key={value} value={value}>{value === 'GOOGLE' ? 'Google' : 'Microsoft'}</option>)}</select><button className="button button-small button-outline">Filter</button></form></div>
      {result.items.length ? <div className="table-scroll"><table><thead><tr><th>Customer</th><th>Domain</th><th>Provider</th><th>Mailboxes</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>{result.items.map((order) => <tr key={order.id}><td><span className="cell-primary">{order.customer.name}</span><small className="cell-secondary">{order.customer.email}</small></td><td><Link href={`/orders/${order.id}`} className="table-link">{order.domain}</Link></td><td>{order.provider === 'GOOGLE' ? 'Google' : 'Microsoft'}</td><td>{order.mailboxCount}</td><td><StatusBadge status={order.status} /></td><td>{order.createdAt.toLocaleDateString()}</td><td><div className="row-actions"><Link href={`/orders/${order.id}`} className="button button-small button-outline">View</Link>{order.status === 'FAILED' && <RetryButton id={order.id} />}</div></td></tr>)}</tbody></table></div> : <div className="empty-table">No matching orders. Try changing the filters.</div>}
      <div className="pagination"><span>Page {page} of {pageCount}</span><div><Link aria-disabled={page <= 1} className={`button button-small button-outline ${page <= 1 ? 'is-disabled' : ''}`} href={query(Math.max(1, page - 1))}>← Previous</Link><Link aria-disabled={page >= pageCount} className={`button button-small button-outline ${page >= pageCount ? 'is-disabled' : ''}`} href={query(Math.min(pageCount, page + 1))}>Next →</Link></div></div>
    </section>
  </>;
}
