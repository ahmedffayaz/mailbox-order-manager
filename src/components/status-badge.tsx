import type { OrderStatus } from '@prisma/client';

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: 'status-pending',
  PROVISIONING: 'status-provisioning',
  ACTIVE: 'status-active',
  FAILED: 'status-failed',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status-badge ${STATUS_STYLES[status]}`}>{status.toLowerCase()}</span>;
}
