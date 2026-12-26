import { useParams } from 'react-router-dom';
import { ErrorState, Spinner } from '@merawall/ui';
import { Invoice, formatDate, useApi, useSession, PageHeader } from '@merawall/client';

export function InvoicePage() {
  const { paymentId } = useParams();
  const { owner } = useSession();
  const { data, error, loading, reload } = useApi('/owner/payments');
  const payment = data?.items.find((p) => p.id === paymentId);
  const rows = payment && [
    ['Owner', owner.name || `+91 ${owner.mobile}`],
    ['Wall', payment.leadId],
    ['Rent for', payment.periodLabel],
    ...(payment.paidAt ? [['Paid on', formatDate(payment.paidAt)]] : []),
  ];
  return (
    <>
      <PageHeader title="Invoice" back="/earnings" />
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {data && !payment && <ErrorState message="Invoice not found" />}
      {payment && <Invoice status={payment.status} rows={rows} amount={payment.amount} />}
    </>
  );
}
