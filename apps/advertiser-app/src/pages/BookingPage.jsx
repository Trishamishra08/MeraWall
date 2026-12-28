import { useState } from 'react';
import { ChevronRight, FileText } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AD_MEDIUMS, BOOKING_STATUS as B, INVOICE_STATUS, WALL_TYPES, formatRupees } from '@merawall/shared';
import { PageHeader, Tracking, formatDate, formatSize, mediaUrl, send, useAction, useApi, useContent, whatsappLink } from '@merawall/client';
import { Button, Card, ErrorState, Spinner, StatusBadge, TextInput, WhatsAppIcon, buttonClass } from '@merawall/ui';
import { BookingBadge } from '../BookingCard.jsx';

const title = 'mb-2 font-heading text-[15px] font-semibold';
const NOTE = {
  [B.REQUESTED]: 'We are checking the wall and will send you the price soon.',
  [B.CONFIRMED]: 'The wall is reserved for you. Our team will contact you about payment and your design.',
  [B.ACTIVE]: 'Your advertisement is on the wall.',
  [B.COMPLETED]: 'This booking has ended. Thank you for advertising with Mera Wall.',
};

function Booking({ booking: b, show }) {
  const { support } = useContent();
  const { busy, error, fields, run } = useAction();
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const act = async (path, body) => { const next = await run(() => send(`/bookings/${b.bookingId}/${path}`, body)); if (next) { show(next); setCancelling(false); } };
  const rows = [
    ['Advertisement', AD_MEDIUMS[b.adMedium]], ['Starts', formatDate(b.startDate)], ['Ends', formatDate(b.endDate)], ['Length', `${b.months} ${b.months === 1 ? 'month' : 'months'}`],
    b.pricePerMonth && ['Price per month', formatRupees(b.pricePerMonth)], b.total && ['Total', <strong key="t" className="text-[13px]">{formatRupees(b.total)}</strong>], b.message && ['Your message', b.message],
  ].filter(Boolean);
  const open = [B.REQUESTED, B.QUOTED].includes(b.status);
  return (
    <div className="space-y-3 px-4 pt-3">
      <Card className="flex items-center gap-3 !rounded-2xl p-2.5"><img src={mediaUrl(b.wall.cover)} alt="" className="h-[74px] w-[92px] rounded-xl object-cover" /><div className="min-w-0 flex-1 space-y-0.5 text-[11px]"><div className="flex items-center justify-between gap-2"><h2 className="text-[13px] font-semibold">{b.wall.wallId}</h2><BookingBadge status={b.status} /></div><p>{WALL_TYPES[b.wall.wallType]}, {b.wall.city}</p><p className="text-ink-soft">{formatSize(b.wall.size)}</p></div></Card>
      {b.status === B.QUOTED && (
        <section className="space-y-2.5 rounded-2xl bg-gradient-to-r from-[#FFF5F2] to-brand-tint p-4">
          <h2 className="text-xs font-medium">Your price is ready</h2>
          <p><span className="text-xl font-bold">{formatRupees(b.total)}</span><span className="block text-[11px] text-ink-soft">{formatRupees(b.pricePerMonth)} per month for {b.months} {b.months === 1 ? 'month' : 'months'}</span></p>
          {b.quoteNote && <p className="text-xs">{b.quoteNote}</p>}
          <Button className="w-full" loading={busy && !cancelling} onClick={() => act('accept')}>Accept and Reserve Wall</Button>
          <p className="text-[11px] text-ink-soft">The wall is reserved for you as soon as you accept.</p>
        </section>
      )}
      {NOTE[b.status] && <p className="px-1 text-xs text-ink-soft">{NOTE[b.status]}</p>}
      {b.closeReason && <p className="rounded-xl bg-[#FBDCD8] p-3 text-xs text-[#8A1C16]"><strong>Reason:</strong> {b.closeReason}</p>}
      {error && !cancelling && <p role="alert" className="text-xs font-medium text-[#A3161A]">{error}</p>}
      {b.proof && <Card className="!rounded-2xl p-4"><h2 className={title}>Your advertisement</h2><a href={mediaUrl(b.proof)} target="_blank" rel="noreferrer"><img src={mediaUrl(b.proof)} alt="Your advertisement on the wall" className="w-full rounded-lg" /></a></Card>}
      {b.invoice && <Card as={Link} to={`/bookings/${b.bookingId}/invoice`} className="flex items-center gap-3 !rounded-2xl p-3 text-xs"><FileText size={18} className="text-brand" aria-hidden="true" /><span className="flex-1"><strong className="block text-[13px]">Invoice {b.invoice.invoiceId}</strong>{formatRupees(b.invoice.amount)}</span><StatusBadge tone={INVOICE_STATUS[b.invoice.status].tone}>{INVOICE_STATUS[b.invoice.status].label}</StatusBadge><ChevronRight size={16} className="text-brand" aria-hidden="true" /></Card>}
      <Card className="!rounded-2xl p-4"><h2 className={title}>Details</h2><dl className="divide-y divide-cream-line">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2 text-xs"><dt className="shrink-0 text-ink-soft">{k}</dt><dd className="min-w-0 break-words text-right font-medium">{v}</dd></div>)}</dl></Card>
      <Card className="!rounded-2xl p-2 pt-3"><h2 className={`${title} px-1`}>Progress</h2><Tracking steps={b.timeline} /></Card>
      <a href={whatsappLink(support.whatsapp, `Hello Mera Wall, about my booking ${b.bookingId}.`)} target="_blank" rel="noreferrer" className={buttonClass('outline', 'w-full')}><WhatsAppIcon size={18} />Ask about this booking</a>
      {open && !cancelling && <Button variant="ghost" className="w-full" onClick={() => setCancelling(true)}>Cancel this request</Button>}
      {open && cancelling && (
        <Card as="form" className="space-y-3 !rounded-2xl p-4" onSubmit={(e) => { e.preventDefault(); act('cancel', { reason }); }}>
          <TextInput label="Why are you cancelling?" autoFocus value={reason} onChange={(e) => setReason(e.target.value)} error={fields.reason ?? error} />
          <div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => setCancelling(false)}>Keep request</Button><Button type="submit" loading={busy}>Cancel request</Button></div>
        </Card>
      )}
    </div>
  );
}

export function BookingPage() {
  const { bookingId } = useParams();
  const booking = useApi(`~/bookings/${encodeURIComponent(bookingId)}`);
  return (
    <>
      <PageHeader title={bookingId} back="/bookings" />
      {booking.loading && <Spinner />}
      {booking.error && <ErrorState message={booking.error.message} onRetry={booking.error.status === 404 ? undefined : booking.reload} />}
      {booking.data && <Booking booking={booking.data} show={booking.setData} />}
    </>
  );
}
