import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ENQUIRY_STATUS, ENQUIRY_TYPES } from '@merawall/shared';
import { formatDate, send, useApi, useForm } from '@merawall/client';
import { Button, StatusBadge, TextInput } from '@merawall/ui';
import { Contact, DataTable, Loaded, Modal, Page, Problem, Rows, Select } from '../ui/parts.jsx';
import { BookingForm } from './BookingForm.jsx';

const Status = ({ status }) => <StatusBadge tone={ENQUIRY_STATUS[status].tone}>{ENQUIRY_STATUS[status].label}</StatusBadge>;

function Details({ enquiry: e, onSaved, onBook }) {
  const f = useForm({ status: e.status === 'NEW' ? 'CONTACTED' : e.status, note: e.note });
  return (
    <form className="space-y-3" onSubmit={f.submit(async (v) => onSaved(await send(`/enquiries/${e.enquiryId}`, v)))}>
      <Rows rows={[['From', e.name], ['Mobile', e.mobile], e.company && ['Company', e.company], e.city && ['City', e.city], e.wallId && ['Wall', e.wallId], e.handledBy && ['Handled by', e.handledBy]]} />
      <p className="rounded-xl bg-cream-deep p-3 text-xs">{e.message}</p>
      <Contact mobile={e.mobile} text={`Hello ${e.name}, thank you for contacting Mera Wall.`} />
      {e.type === 'ADVERTISER' && <Button variant="outline" className="w-full" onClick={onBook}>Create booking</Button>}
      <Select label="Status" value={f.values.status} onChange={(x) => f.set({ status: x.target.value })} options={Object.entries(ENQUIRY_STATUS).map(([value, m]) => ({ value, label: m.label }))} />
      <TextInput label="Note (optional)" multiline rows={2} {...f.bind('note')} />
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>Save</Button>
    </form>
  );
}

export function EnquiriesPage() {
  const list = useApi('~/enquiries');
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);
  const [booking, setBooking] = useState(null);
  const columns = [
    { label: 'Enquiry', text: (e) => e.enquiryId, cell: (e) => <button type="button" onClick={() => setOpen(e)} className="font-semibold text-brand hover:underline">{e.enquiryId}</button> },
    { label: 'From', text: (e) => `${e.name} ${e.company}`, cell: (e) => <>{e.name}<span className="block text-[11px] text-ink-soft">{e.company || e.mobile}</span></> },
    { label: 'Mobile', text: (e) => e.mobile, only: 'export' },
    { label: 'Type', text: (e) => ENQUIRY_TYPES[e.type], cell: (e) => ENQUIRY_TYPES[e.type] },
    { label: 'Wall', text: (e) => e.wallId, cell: (e) => e.wallId || '-' },
    { label: 'Message', text: (e) => e.message, cell: (e) => <span className="line-clamp-2 max-w-72">{e.message}</span> },
    { label: 'Received', text: (e) => e.createdAt.slice(0, 10), cell: (e) => formatDate(e.createdAt) },
    { label: 'Status', text: (e) => ENQUIRY_STATUS[e.status].label, cell: (e) => <Status status={e.status} /> },
  ];
  return (
    <Page title="Enquiries" text="Messages from the website.">
      <Loaded from={list}>{(all) => <DataTable columns={columns} rows={all.map((e) => ({ ...e, key: e.enquiryId }))} name="mera-wall-enquiries" empty="No enquiries yet." search="Search name, mobile or wall" />}</Loaded>
      {open && <Modal title={open.enquiryId} onClose={() => setOpen(null)}><Details enquiry={open} onSaved={(next) => { list.setData(next); setOpen(null); }} onBook={() => { setBooking(open); setOpen(null); }} /></Modal>}
      {booking && <Modal title="New booking" onClose={() => setBooking(null)}><BookingForm preset={{ wallId: booking.wallId, name: booking.name, company: booking.company, mobile: booking.mobile }} onDone={(b) => navigate(`/bookings/${b.bookingId}`)} /></Modal>}
    </Page>
  );
}
