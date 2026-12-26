import { useParams } from 'react-router-dom';
import { Invoice, PageHeader, formatDate, useApi, useSession } from '@merawall/client';
import { ErrorState, Spinner } from '@merawall/ui';

export function InvoicePage() {
  const { bookingId } = useParams();
  const { user } = useSession();
  const { data: b, error, loading, reload } = useApi(`~/bookings/${encodeURIComponent(bookingId)}`);
  const rows = b?.invoice && [
    ['Invoice', b.invoice.invoiceId], ['Billed to', user.company], ...(user.gstin ? [['GSTIN', user.gstin]] : []), ['Booking', b.bookingId], ['Wall', `${b.wall.wallId}, ${b.wall.city}`],
    ['Period', `${formatDate(b.startDate)} to ${formatDate(b.endDate)}`], ...(b.invoice.paidAt ? [['Paid on', formatDate(b.invoice.paidAt)]] : []),
  ];
  return (
    <>
      <PageHeader title="Invoice" back={`/bookings/${bookingId}`} />
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {b && !b.invoice && <ErrorState message="This booking has no invoice yet" />}
      {rows && <Invoice status={b.invoice.status} rows={rows} amount={b.invoice.amount} />}
    </>
  );
}
