import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AD_MEDIUMS, BOOKING_META, PERMISSION as P, can, formatRupees } from '@merawall/shared';
import { formatDate, mediaUrl, useApi, useSession } from '@merawall/client';
import { Button, StatusBadge } from '@merawall/ui';
import { DataTable, Loaded, Modal, Page, Select } from '../ui/parts.jsx';
import { BookingForm } from './BookingForm.jsx';

export const BookingBadge = ({ status }) => <StatusBadge tone={BOOKING_META[status].tone}>{BOOKING_META[status].label}</StatusBadge>;

export function BookingsPage() {
  const { user } = useSession();
  const manage = can(user.role, P.BOOKING_MANAGE);
  const bookings = useApi('~/bookings');
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  const status = params.get('status') ?? '';
  const columns = [
    { label: 'Booking ID', text: (b) => b.bookingId, cell: (b) => <span className="flex items-center gap-2.5"><img src={mediaUrl(b.wall.cover)} alt="" loading="lazy" className="h-9 w-[52px] shrink-0 rounded-md bg-cream-deep object-cover" />{b.bookingId}</span> },
    { label: 'Advertiser', text: (b) => b.advertiser.company, cell: (b) => b.advertiser.company || 'New advertiser' },
    { label: 'Wall', text: (b) => `${b.wall.wallId}, ${b.wall.city}`, cell: (b) => <>{b.wall.wallId}<span className="block text-[11px] text-ink-soft">{b.wall.city}</span></> },
    { label: 'Type', text: (b) => AD_MEDIUMS[b.adMedium], cell: (b) => AD_MEDIUMS[b.adMedium] },
    { label: 'Period', text: (b) => `${b.startDate} to ${b.endDate}`, cell: (b) => <>{formatDate(b.startDate)}<span className="block text-[11px] text-ink-soft">{b.months} {b.months === 1 ? 'month' : 'months'}</span></> },
    ...(manage ? [
      { label: 'Total', text: (b) => b.total ?? '', cell: (b) => (b.total ? formatRupees(b.total) : '-') },
      { label: 'Payment', text: (b) => b.invoice?.status ?? '', cell: (b) => ({ PAID: 'Paid', PENDING: 'Pending', REFUND_DUE: 'Refund due', CANCELLED: 'Cancelled' })[b.invoice?.status] ?? '-' },
    ] : []),
    { label: 'Status', text: (b) => BOOKING_META[b.status].label, cell: (b) => <BookingBadge status={b.status} /> },
  ];
  return (
    <Page title={manage ? 'Bookings' : 'Ads to Post'} text={manage ? 'Requests from advertisers, from first request to the end of the campaign.' : 'Confirmed advertisements on your walls. Add a photo once each is up.'} action={manage && <Button onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" />New booking</Button>}>
      <Loaded from={bookings}>
        {(all) => (
          <DataTable
            columns={columns} rows={all.filter((b) => !status || b.status === status).map((b) => ({ ...b, key: b.bookingId }))} link={(b) => `/bookings/${b.bookingId}`} name={manage ? 'mera-wall-bookings' : undefined}
            empty="No bookings here yet." search="Search booking, advertiser or wall"
            filters={<Select label="Status" all="All" value={status} onChange={(e) => setParams(e.target.value ? { status: e.target.value } : {}, { replace: true })} options={Object.entries(BOOKING_META).map(([value, m]) => ({ value, label: m.label }))} />}
          />
        )}
      </Loaded>
      {adding && <Modal title="New booking" onClose={() => setAdding(false)}><BookingForm onDone={(b) => navigate(`/bookings/${b.bookingId}`)} /></Modal>}
    </Page>
  );
}
