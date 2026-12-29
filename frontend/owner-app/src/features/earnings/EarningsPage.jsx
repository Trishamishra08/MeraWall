import { IndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatRupees } from '@merawall/shared';
import { Card, EmptyState, ErrorState, SectionHeading, Spinner, StatusBadge } from '@merawall/ui';
import { useApi, PageHeader } from '@merawall/client';

export function EarningsPage() {
  const summary = useApi('/owner/walls/summary');
  const payments = useApi('/owner/payments');
  const error = summary.error || payments.error;
  const ready = summary.data && payments.data;
  return (
    <>
      <PageHeader title="Earnings" back="/" />
      {error && <ErrorState message={error.message} onRetry={() => { summary.reload(); payments.reload(); }} />}
      {!error && !ready && <Spinner />}
      {ready && (
        <div className="space-y-3.5 px-4 pt-3">
          <div className="rounded-xl bg-brand-deep p-4 text-white">
            <p className="text-xs opacity-85">Estimated monthly rent</p>
            <p className="text-xl font-bold">{formatRupees(summary.data.estimatedMonthlyRent)}</p>
            <p className="mt-1 text-[10px] opacity-85">Based on the rent you expect. The agreement decides the final amount.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-3"><p className="text-xs text-ink-soft">Received</p><p className="text-base font-bold">{formatRupees(payments.data.paid)}</p></Card>
            <Card className="p-3"><p className="text-xs text-ink-soft">Pending</p><p className="text-base font-bold">{formatRupees(payments.data.pending)}</p></Card>
          </div>
          <SectionHeading>Payments</SectionHeading>
          {payments.data.items.length === 0 && <EmptyState icon={IndianRupee} title="No payments yet" text="Payments appear here once your wall is booked." />}
          <ul className="space-y-3">
            {payments.data.items.map((p) => (
              <Card as="li" key={p.id} className="flex items-center justify-between p-3">
                <div><p className="font-semibold">{formatRupees(p.amount)}</p><p className="text-[11px] text-ink-soft">{p.leadId}, {p.periodLabel}</p><Link to={`/earnings/${p.id}`} className="inline-flex min-h-9 items-center text-xs font-semibold text-brand">View invoice</Link></div>
                <StatusBadge tone={p.status === 'PAID' ? 'success' : 'pending'}>{p.status === 'PAID' ? 'Paid' : 'Pending'}</StatusBadge>
              </Card>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
