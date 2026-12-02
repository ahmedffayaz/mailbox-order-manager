'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/api';

export function CreateOrderForm() {
  const router = useRouter();
  const key = useRef<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    key.current ??= crypto.randomUUID();
    try {
      const result = await api.createOrder({
        domain: String(form.get('domain')),
        provider: String(form.get('provider')),
        mailboxCount: Number(form.get('mailboxCount')),
      }, key.current);
      router.push(`/orders/${result.order.id}`);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to create order.');
      setBusy(false);
    }
  }

  return (
    <form className="form-stack order-form" onSubmit={submit}>
      <label>Domain<input name="domain" required placeholder="example.com" autoComplete="off" /><span className="field-hint">Mailboxes will use this domain.</span></label>
      <label>Provider<select name="provider" defaultValue="GOOGLE"><option value="GOOGLE">Google Workspace</option><option value="MICROSOFT">Microsoft 365</option></select></label>
      <label>Mailbox count<input name="mailboxCount" type="number" min={1} max={50} defaultValue={5} required /><span className="field-hint">Choose between 1 and 50 mailboxes.</span></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary" disabled={busy}>{busy ? 'Submitting order…' : 'Submit order'}</button>
    </form>
  );
}
