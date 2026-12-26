import { AlertTriangle, CheckCircle2, Clock, FileText, XCircle } from 'lucide-react';

type StatusVariant = 'positive' | 'warning' | 'danger' | 'neutral' | 'info';

const VARIANT_MAP: Record<StatusVariant, { text: string; Icon: typeof CheckCircle2 }> = {
  positive: { text: 'text-emerald-700 dark:text-emerald-400', Icon: CheckCircle2 },
  warning: { text: 'text-amber-700 dark:text-amber-400', Icon: Clock },
  danger: { text: 'text-red-700 dark:text-red-400', Icon: AlertTriangle },
  info: { text: 'text-sky-700 dark:text-sky-400', Icon: FileText },
  neutral: { text: 'text-slate-600 dark:text-slate-400', Icon: XCircle },
};

export function resolveStatusVariant(status: string): StatusVariant {
  switch (status) {
    case 'Paid':
    case 'In Stock':
      return 'positive';
    case 'Pending':
    case 'Partial':
    case 'Low Stock':
      return 'warning';
    case 'Overdue':
    case 'Out of Stock':
    case 'Refunded':
      return 'danger';
    case 'Sent':
    case 'Active':
      return 'info';
    default:
      return 'neutral';
  }
}

/**
 * Unboxed accessible status indicator pairing icon + explicit text label
 * (never conveys status by color alone and avoids rounded pill clutter).
 */
export function StatusText({ label, variant }: { label: string; variant?: StatusVariant }) {
  const v = variant || resolveStatusVariant(label);
  const { text, Icon } = VARIANT_MAP[v];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${text}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
