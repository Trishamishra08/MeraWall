import { CalendarCheck } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { BOOKING_STATUS as B } from '@merawall/shared';
import { PageHeader, useApi } from '@merawall/client';
import { EmptyState, ErrorState, Spinner, buttonClass } from '@merawall/ui';
import { BookingCard } from '../BookingCard.jsx';

const TABS = [
  ['', 'All', Object.values(B)], ['open', 'Requests', [B.REQUESTED, B.QUOTED]], ['booked', 'Confirmed', [B.CONFIRMED]], ['live', 'Live', [B.ACTIVE]], ['closed', 'Closed', [B.COMPLETED, B.CANCELLED, B.DECLINED]],
];

export function BookingsPage() {
  const { data, error, loading, reload } = useApi('~/bookings');
  const [params, setParams] = useSearchParams();
  const show = params.get('show') ?? '';
  const visible = data?.filter((b) => (TABS.find(([k]) => k === show) ?? TABS[0])[2].includes(b.status));
  return (
    <>
      <PageHeader title="My Bookings" />
      <div role="group" aria-label="Show" className="flex gap-1.5 overflow-x-auto px-4 pt-3 [scrollbar-width:none]">
        {TABS.map(([key, label]) => <button key={key} type="button" aria-pressed={show === key} onClick={() => setParams(key ? { show: key } : {}, { replace: true })} className={`min-h-8 flex-1 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-medium ${show === key ? 'border-brand-dark bg-brand-dark text-white' : 'border-cream-line bg-white'}`}>{label}</button>)}
      </div>
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {visible?.length === 0 && <EmptyState icon={CalendarCheck} title={data.length ? 'Nothing here' : 'No bookings yet'} text={data.length ? 'You have no bookings of this kind.' : 'Choose a wall and ask for its price.'} action={<Link to="/walls" className={buttonClass()}>Find Walls</Link>} />}
      <ul className="space-y-2.5 px-4 pt-3">{visible?.map((b) => <li key={b.bookingId}><BookingCard booking={b} /></li>)}</ul>
    </>
  );
}
