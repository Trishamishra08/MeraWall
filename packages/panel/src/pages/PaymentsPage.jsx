import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { INVOICE_STATUS, formatRupees, ownerPaymentSchema } from '@merawall/shared';
import { formatDate, send, useApi, useForm } from '@merawall/client';
import { Button, StatusBadge, TextInput } from '@merawall/ui';
import { DataTable, Loaded, Modal, Page, Problem, Select } from '../ui/parts.jsx';

function Paid({ item, kind, onDone }) {
  const f = useForm({ reference: '' });
  const refund = item.status === 'REFUND_DUE';
  const path = kind === 'owner' ? `/payments/${item.id}/paid` : `/invoices/${item.id}/${refund ? 'refunded' : 'paid'}`;
  return (
    <form className="space-y-3" onSubmit={f.submit(async (v) => onDone(await send(path, v)))}>
      <p className="text-[13px]">{refund ? 'Refund to' : kind === 'owner' ? 'Rent paid to' : 'Payment received from'} <strong>{item.name}</strong>: <strong>{formatRupees(item.amount)}</strong> for {item.leadId}.</p>
      <TextInput label="Reference (optional)" placeholder="UPI, NEFT or cheque number" {...f.bind('reference')} />
      <p className="text-[11px] text-ink-soft">This records money that has already moved. It does not transfer anything.</p>
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>{refund ? 'Record refund' : 'Record payment'}</Button>
    </form>
  );
}

function AddRent({ walls, onDone }) {
  const f = useForm({ leadId: '', month: new Date().toLocaleDateString('en-CA').slice(0, 7), amount: '' }, ownerPaymentSchema);
  return (
    <form noValidate className="space-y-3" onSubmit={f.submit(async (v) => onDone(await send('/payments', v)))}>
      <Select label="Wall" all="Choose a wall" value={f.values.leadId} error={f.errors.leadId} onChange={(e) => f.set({ leadId: e.target.value, amount: walls.find((w) => w.leadId === e.target.value)?.rent ?? '' })} options={walls.map((w) => ({ value: w.leadId, label: `${w.leadId}, ${w.owner}` }))} />
      <div className="grid grid-cols-2 gap-3"><TextInput label="Month" type="month" {...f.bind('month')} /><TextInput label="Amount" prefix="₹" inputMode="numeric" {...f.bind('amount')} /></div>
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>Add rent</Button>
    </form>
  );
}

export function PaymentsPage() {
  const data = useApi('~/payments');
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(null);
  const kind = params.get('show') === 'advertiser' ? 'advertiser' : 'owner';
  const done = (next) => { data.setData(next); setOpen(null); };
  const columns = [
    ...(kind === 'advertiser' ? [{ label: 'Invoice', text: (p) => p.id, cell: (p) => <strong className="font-semibold">{p.id}</strong> }] : []),
    { label: kind === 'owner' ? 'Owner' : 'Advertiser', text: (p) => p.name, cell: (p) => <>{p.name}<span className="block text-[11px] text-ink-soft">{p.mobile}</span></> },
    { label: 'Wall', text: (p) => p.leadId, cell: (p) => <span className="whitespace-nowrap">{p.leadId}</span> },
    kind === 'owner' ? { label: 'Rent for', text: (p) => p.periodLabel, cell: (p) => p.periodLabel } : { label: 'Booking', text: (p) => p.bookingId, cell: (p) => <span className="whitespace-nowrap">{p.bookingId}</span> },
    { label: 'Amount', text: (p) => p.amount, cell: (p) => <strong className="font-semibold">{formatRupees(p.amount)}</strong> },
    { label: 'Paid on', text: (p) => p.paidAt?.slice(0, 10) ?? '', cell: (p) => (p.paidAt ? formatDate(p.paidAt) : '-') }, { label: 'Reference', text: (p) => p.reference, cell: (p) => p.reference || '-' },
    { label: 'Status', text: (p) => INVOICE_STATUS[p.status].label, cell: (p) => <StatusBadge tone={INVOICE_STATUS[p.status].tone}>{INVOICE_STATUS[p.status].label}</StatusBadge> },
    { label: 'Action', text: () => '', cell: (p) => (['PENDING', 'REFUND_DUE'].includes(p.status) ? <Button variant="outline" className="!min-h-8 !px-2.5 text-xs" onClick={() => setOpen(p)}>{p.status === 'REFUND_DUE' ? 'Refunded' : 'Mark paid'}</Button> : '-') },
  ];
  return (
    <Page title="Payments" text="Rent paid to owners, and money received from advertisers." action={kind === 'owner' && data.data && <Button onClick={() => setOpen('add')}><Plus size={16} aria-hidden="true" />Add owner rent</Button>}>
      <div role="group" aria-label="Which payments" className="flex gap-2">
        {[['owner', 'To owners'], ['advertiser', 'From advertisers']].map(([key, label]) => <Button key={key} variant={kind === key ? 'primary' : 'outline'} aria-pressed={kind === key} onClick={() => setParams({ show: key }, { replace: true })}>{label}</Button>)}
      </div>
      <Loaded from={data}>{(d) => <DataTable key={kind} columns={columns} rows={d[kind].map((p) => ({ ...p, key: p.id }))} name={`mera-wall-payments-${kind}`} empty="No payments yet." search="Search name, wall or reference" />}</Loaded>
      {open === 'add' && <Modal title="Add owner rent" onClose={() => setOpen(null)}><AddRent walls={data.data.walls} onDone={done} /></Modal>}
      {open?.id && <Modal title={open.status === 'REFUND_DUE' ? 'Record refund' : 'Record payment'} onClose={() => setOpen(null)}><Paid item={open} kind={kind} onDone={done} /></Modal>}
    </Page>
  );
}
