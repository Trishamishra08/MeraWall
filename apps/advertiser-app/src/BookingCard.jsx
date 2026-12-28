import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AD_MEDIUMS, BOOKING_META, WALL_TYPES } from '@merawall/shared';
import { formatDate, mediaUrl } from '@merawall/client';
import { Card, StatusBadge } from '@merawall/ui';

export const BookingBadge = ({ status }) => <StatusBadge tone={BOOKING_META[status].tone}>{BOOKING_META[status].label}</StatusBadge>;

export function BookingCard({ booking: b }) {
  return (
    <Card as={Link} to={`/bookings/${b.bookingId}`} className="flex items-center gap-3 !rounded-2xl p-2.5">
      <img src={mediaUrl(b.wall.cover)} alt="" loading="lazy" className="h-[74px] w-[92px] shrink-0 rounded-xl bg-cream-deep object-cover" />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center justify-between gap-2"><h3 className="text-[13px] font-semibold">{b.bookingId}</h3><BookingBadge status={b.status} /></div>
        <p className="truncate text-xs">{WALL_TYPES[b.wall.wallType]}, {b.wall.city}</p>
        <p className="text-[11px] text-ink-soft">{AD_MEDIUMS[b.adMedium]}, {b.months} {b.months === 1 ? 'month' : 'months'} from {formatDate(b.startDate)}</p>
      </div>
      <ChevronRight size={16} className="shrink-0 text-brand" aria-hidden="true" />
    </Card>
  );
}
