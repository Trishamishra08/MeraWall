import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AD_MEDIUMS, BOOKING_STATUS as B, INVOICE_STATUS, PERMISSION as P, can, formatRupees, quoteSchema } from '@merawall/shared';
import { formatDate, formatSize, mediaUrl, send, Tracking, useAction, useApi, useForm, useSession } from '@merawall/client';
import { Button, ErrorState, StatusBadge, TextInput } from '@merawall/ui';
import { Contact, Loaded, Page, Panel, PhotoInput, Problem, ReasonModal, Rows } from '../ui/parts.jsx';
import { BookingBadge } from './BookingsPage.jsx';

function QuoteForm({ booking, show }) {
  const f = useForm({ pricePerMonth: booking.pricePerMonth ?? booking.suggestedPrice, startDate: booking.startDate, months: booking.months, note: booking.quoteNote }, quoteSchema);
  const total = Number(f.values.pricePerMonth) * Number(f.values.months) || 0;
  return (
    <form noValidate className="space-y-3" onSubmit={f.submit(async (v) => show(await send(`/bookings/${booking.bookingId}/quote`, v)))}>
      <TextInput label="Price per month" prefix="₹" inputMode="numeric" {...f.bind('pricePerMonth')} hint={`Owner's rent ${formatRupees(booking.ownerRent)}. Suggested price ${formatRupees(booking.suggestedPrice)}.`} />
      <div className="grid grid-cols-2 gap-3"><TextInput label="Starts on" type="date" {...f.bind('startDate')} /><TextInput label="Months" inputMode="numeric" {...f.bind('months')} /></div>
      <TextInput label="Note to the advertiser (optional)" {...f.bind('note')} placeholder="Printing included" />
      <p className="flex justify-between text-sm font-semibold"><span>Total</span><span>{formatRupees(total)}</span></p>
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>{booking.status === B.QUOTED ? 'Send new price' : 'Send price'}</Button>
    </form>
  );
}

function PostForm({ booking, show }) {
  const [photos, setPhotos] = useState([]);
  const { busy, error, fields, run } = useAction();
  return (
    <div className="space-y-3">
      <PhotoInput label="Photo of the advertisement on the wall" photos={photos} onChange={setPhotos} error={fields._} />
      <Problem>{error}</Problem>
      <Button className="w-full" disabled={!photos.length} loading={busy} onClick={async () => { const next = await run(() => send(`/bookings/${booking.bookingId}/post`, { photo: photos[0] })); if (next) show(next); }}>Advertisement is up</Button>
    </div>
  );
}

const HELP = {
  REQUESTED: 'Send a price. The advertiser accepts it in the Advertiser App.',
  QUOTED: 'Waiting for the advertiser to accept. You can still change the price.',
  CONFIRMED: 'The wall is reserved. After payment, put the advertisement up and add a photo.',
  ACTIVE: 'The advertisement is live. End the booking when the period is over.',
};

function Booking({ booking: b, show }) {
  const { user } = useSession();
  const manage = can(user.role, P.BOOKING_MANAGE);
  const [open, setOpen] = useState('');
  const { busy, error, fields, run } = useAction();
  const act = async (path, body) => { const next = await run(() => send(`/bookings/${b.bookingId}/${path}`, body)); if (next) show(next); return next; };
  const openRequest = [B.REQUESTED, B.QUOTED].includes(b.status);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-4 max-lg:order-2">
        <Panel title="Wall" action={<Link to={`/leads/${b.wall.wallId}`} className="text-xs font-semibold text-brand">Open {b.wall.wallId}</Link>}>
          <div className="flex gap-4"><img src={mediaUrl(b.wall.cover)} alt="" className="h-24 w-36 rounded-lg object-cover" /><div className="space-y-1 text-xs"><p className="text-sm font-semibold">{b.wall.wallId}</p><p>{b.wall.city}, {b.wall.state}</p><p>{formatSize(b.wall.size)}</p></div></div>
        </Panel>
        <Panel title="Booking">
          <Rows rows={[
            ['Company', b.advertiser.company || 'Profile not completed'], manage && ['Contact person', b.advertiser.name], manage && ['Mobile', b.advertiser.mobile],
            ['Advertisement', AD_MEDIUMS[b.adMedium]], ['Period', `${formatDate(b.startDate)} to ${formatDate(b.endDate)}`], ['Length', `${b.months} ${b.months === 1 ? 'month' : 'months'}`],
            manage && b.pricePerMonth && ['Price', `${formatRupees(b.pricePerMonth)} / month`], manage && b.total && ['Total', formatRupees(b.total)], manage && b.message && ['Message', b.message], b.closeReason && ['Reason', b.closeReason],
            manage && ['Source', b.source === 'OFFICE' ? 'Added by staff' : 'Advertiser App'],
          ]} />
        </Panel>
        {b.proof && <Panel title="Advertisement on the wall"><a href={mediaUrl(b.proof)} target="_blank" rel="noreferrer"><img src={mediaUrl(b.proof)} alt="The posted advertisement" className="max-h-80 rounded-lg" /></a></Panel>}
      </div>
      <div className="space-y-4">
        {HELP[b.status] && (
          <Panel title="Next step">
            <p className="mb-3 text-xs text-ink-soft">{HELP[b.status]}</p>
            <div className="space-y-3">
              {manage && openRequest && <QuoteForm key={b.status} booking={b} show={show} />}
              {b.status === B.CONFIRMED && <PostForm booking={b} show={show} />}
              {manage && b.status === B.ACTIVE && <Button className="w-full" loading={busy} onClick={() => { if (window.confirm(`End this booking? ${b.wall.wallId} becomes available again.`)) act('complete'); }}>End booking</Button>}
              {manage && openRequest && <Button variant="ghost" className="w-full" onClick={() => setOpen('decline')}>Decline request</Button>}
              {manage && b.status === B.CONFIRMED && <Button variant="ghost" className="w-full" onClick={() => setOpen('cancel')}>Cancel booking</Button>}
              <Problem>{!open && error}</Problem>
            </div>
          </Panel>
        )}
        {manage && b.invoice && (
          <Panel title="Invoice" action={<StatusBadge tone={INVOICE_STATUS[b.invoice.status].tone}>{INVOICE_STATUS[b.invoice.status].label}</StatusBadge>}>
            <Rows rows={[['Invoice', b.invoice.invoiceId], ['Amount', formatRupees(b.invoice.amount)], b.invoice.paidAt && ['Paid on', formatDate(b.invoice.paidAt)]]} />
            {b.invoice.status === 'PENDING' && <p className="mt-2 text-[11px] text-ink-soft">{can(user.role, P.PAYMENT_MANAGE) ? <Link to="/payments?show=advertiser" className="font-semibold text-brand">Record the payment</Link> : 'An Admin records the payment.'}</p>}
          </Panel>
        )}
        {manage && b.advertiser.mobile && <Panel title="Contact advertiser"><Contact mobile={b.advertiser.mobile} whatsapp={b.advertiser.whatsapp} text={`Hello, this is Mera Wall about your booking ${b.bookingId}.`} /></Panel>}
        <Panel title="Progress"><Tracking steps={b.timeline} /></Panel>
      </div>
      {open && <ReasonModal title={open === 'decline' ? 'Decline request' : 'Cancel booking'} label="Reason (the advertiser will see this)" button={open === 'decline' ? 'Decline request' : 'Cancel booking'} busy={busy} error={fields.reason ?? error} onClose={() => setOpen('')} onSend={(reason) => act(open, { reason })} />}
    </div>
  );
}

export function BookingPage() {
  const { bookingId } = useParams();
  const booking = useApi(`~/bookings/${encodeURIComponent(bookingId)}`);
  if (booking.error?.status === 404) return <ErrorState message="This booking was not found, or it is not in your branch." />;
  return <Page title={bookingId} back="/bookings" action={booking.data && <BookingBadge status={booking.data.status} />}><Loaded from={booking}>{(data) => <Booking booking={data} show={booking.setData} />}</Loaded></Page>;
}
