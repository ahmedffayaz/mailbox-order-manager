'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/api';

export function RetryButton({ id }: { id: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function retry() {
    setBusy(true); setError('');
    try { await api.retryOrder(id); router.refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not retry order.'); }
    finally { setBusy(false); }
  }
  return <span className="retry-wrap"><button className="button button-small button-outline" onClick={retry} disabled={busy}>{busy ? 'Retrying…' : 'Retry order'}</button>{error && <small className="form-error">{error}</small>}</span>;
}
