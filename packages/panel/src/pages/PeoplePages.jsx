import { Link } from 'react-router-dom';
import { formatDate, send, useAction, useApi } from '@merawall/client';
import { Button, StatusBadge } from '@merawall/ui';
import { DataTable, Loaded, Page } from '../ui/parts.jsx';

const Links = ({ items, to }) => (items.length ? <span className="flex flex-wrap gap-x-2">{items.slice(0, 6).map((id) => <Link key={id} to={`${to}/${id}`} className="text-brand hover:underline">{id}</Link>)}{items.length > 6 && `+${items.length - 6} more`}</span> : '-');

export function OwnersPage() {
  const owners = useApi('~/owners');
  const columns = [
    { label: 'Owner', text: (o) => o.name, cell: (o) => <strong className="font-semibold">{o.name || 'No name yet'}</strong> },
    { label: 'Mobile', text: (o) => o.mobile, cell: (o) => <a href={`tel:+91${o.mobile}`} className="text-brand">{o.mobile}</a> },
    { label: 'WhatsApp', text: (o) => o.whatsapp, cell: (o) => o.whatsapp }, { label: 'City', text: (o) => o.city, cell: (o) => o.city || '-' },
    { label: 'Walls', text: (o) => o.walls.map((w) => w.leadId).join(' '), cell: (o) => <Links items={o.walls.map((w) => w.leadId)} to="/leads" /> },
    { label: 'Joined', text: (o) => o.createdAt.slice(0, 10), cell: (o) => formatDate(o.createdAt) },
  ];
  return <Page title="Owners" text="People who registered walls."><Loaded from={owners}>{(all) => <DataTable columns={columns} rows={all.map((o) => ({ ...o, key: o.id }))} name="mera-wall-owners" empty="No owners yet." search="Search name, mobile, city or wall" />}</Loaded></Page>;
}

function Block({ advertiser: a, reload }) {
  const { busy, run } = useAction();
  return <Button variant="ghost" className="!min-h-8 !px-2 text-xs" loading={busy} onClick={async () => { if (!a.active || window.confirm(`Block ${a.company || a.mobile}? They will be signed out.`)) { if (await run(() => send(`/advertisers/${a.advertiserId}/active`, { active: !a.active }))) reload(); } }}>{a.active ? 'Block' : 'Allow'}</Button>;
}

export function AdvertisersPage() {
  const list = useApi('~/advertisers');
  const columns = [
    { label: 'Company', text: (a) => a.company, cell: (a) => <strong className="font-semibold">{a.company || 'Profile not completed'}</strong> },
    { label: 'Contact person', text: (a) => a.name, cell: (a) => a.name || '-' }, { label: 'Mobile', text: (a) => a.mobile, cell: (a) => <a href={`tel:+91${a.mobile}`} className="text-brand">{a.mobile}</a> },
    { label: 'City', text: (a) => a.city, cell: (a) => a.city || '-' }, { label: 'GSTIN', text: (a) => a.gstin, cell: (a) => a.gstin || '-' },
    { label: 'Bookings', text: (a) => a.bookings.map((b) => b.bookingId).join(' '), cell: (a) => <Links items={a.bookings.map((b) => b.bookingId)} to="/bookings" /> },
    { label: 'Account', text: (a) => (a.active ? 'Active' : 'Blocked'), cell: (a) => <span className="flex items-center gap-1"><StatusBadge tone={a.active ? 'success' : 'danger'}>{a.active ? 'Active' : 'Blocked'}</StatusBadge><Block advertiser={a} reload={list.reload} /></span> },
  ];
  return <Page title="Advertisers" text="Companies using the Advertiser App, and those your team added."><Loaded from={list}>{(all) => <DataTable columns={columns} rows={all.map((a) => ({ ...a, key: a.advertiserId }))} name="mera-wall-advertisers" empty="No advertisers yet." search="Search company, person or mobile" />}</Loaded></Page>;
}
