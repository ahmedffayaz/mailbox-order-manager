import type { Metadata } from 'next';
import Link from 'next/link';
import { CreateOrderForm } from '@/components/create-order-form';

export const metadata: Metadata = { title: 'New order' };

export default function NewOrderPage() {
  return <>
    <Link href="/orders" className="back-link">← All orders</Link>
    <div className="page-heading"><div><div className="eyebrow">NEW REQUEST</div><h1>Create an order</h1><p className="muted">Choose a provider and tell us how many mailboxes you need.</p></div></div>
    <section className="panel form-panel"><div className="panel-heading"><div><h2>Order details</h2><p className="muted">Provisioning usually completes in a few minutes.</p></div><span className="step-indicator">01 <i>/ 01</i></span></div><CreateOrderForm /></section>
  </>;
}
